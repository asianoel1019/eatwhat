# ==============================================================================
# EatWhat 2.0 (吃啥 2.0 - Local-First 美食決策器 PWA) - scp-deploy.ps1 部署腳本
# ==============================================================================
# 2.0 升級特性：
#   1. 測試把關建置：部署前自動執行 `npm run build` (自動觸發 Vitest prebuild 測試 -> tsc -b -> Vite 分包)。
#   2. 雙層瓦片保護：嚴格保護遠端 `tiles/` (Bronze 原始爬蟲) 與 `tiles-v2/` (Gold Geohash 2.0)，絕不從本機覆蓋。
#   3. 排除 docs/：本地規劃文件與手冊絕不打包上傳至正式機。
#   4. 遠端自動編譯 2.0 瓦片：部署後自動於遠端觸發 `scripts/tile-compiler.mjs`，5 秒產出最新 Geohash 2.0 瓦片。
#   5. PM2 雙軌守護：自動同步並重載 `ecosystem.config.cjs` (eatwhat-tile-compiler + 既有 eatwhat-scanner)。
#   6. 智慧增量比對 + 雙傳輸通道：MD5 差異比對、backups/ 保留 10 份快照、支援 PuTTY (plink/pscp) 與 OpenSSH。
#
# 使用方式範例：
#   基本部署（使用環境變數）：
#     $env:DEPLOY_REMOTE = "root@your-server-ip"
#     $env:DEPLOY_SSH_PASSWORD = "your-password"
#     .\scripts\scp-deploy.ps1
#
#   帶入參數：
#     .\scripts\scp-deploy.ps1 -Remote "root@192.168.1.100" -Destination "/usr/share/nginx/eatwhat" -Theme 3
#     .\scripts\scp-deploy.ps1 -Remote "root@192.168.1.100" -AiGatewayUrl "https://eatwhat-ai.workers.dev"
#     .\scripts\scp-deploy.ps1 -Remote "root@192.168.1.100" -DryRun        # 模擬比對，不上傳
#     .\scripts\scp-deploy.ps1 -Remote "root@192.168.1.100" -Force         # 強制覆蓋全站
#     .\scripts\scp-deploy.ps1 -Remote "root@192.168.1.100" -SkipConfirm   # 跳過確認提示
# ==============================================================================

[CmdletBinding()]
[Diagnostics.CodeAnalysis.SuppressMessageAttribute('PSAvoidUsingPlainTextForPassword', 'Password')]
param(
    # 本機來源專案目錄（留空則自動鎖定 EatWhat2.0 專案根目錄）
    [string]$Source = "",

    # 遠端主機（格式：user@host 或 host）
    [string]$Remote = "",

    # 遠端網站目標目錄（預設為 Nginx 站台路徑）
    [string]$Destination = "",

    # SSH 連線埠號（預設 22）
    [int]$Port = 0,

    # SSH 連線密碼（搭配 PuTTY plink/pscp 進行免金鑰批次部署；若留空則使用 SSH Key）
    [string]$Password = "",

    # PuTTY 工具路徑（留空則自動從 PATH 或預設路徑查找）
    [string]$Plink = "",
    [string]$Pscp = "",

    # 部署完成後執行的遠端自訂指令
    [string]$PostCommand = "",

    # 部署模式：預設僅發布編譯後的 dist/ + 2.0 瓦片編譯組件
    [switch]$DeployAll,

    # 排除的檔案樣式
    [string[]]$Exclude = @(
        '.git', '.gitignore', '.github', '.vscode', '.idea', '.agents', '.gemini',
        'node_modules', 'docs', 'logs', '*.log', 'backups', '*.bak',
        '.env', '.env.local', 'scratch', 'android', 'ios', 'workers', 'supabase',
        '*.md', 'tsconfig*.json', 'vite.config.ts'
    ),

    # 強制全部覆蓋上傳（不比對 MD5）
    [switch]$Force,

    # 模擬測試（只列出差異比對結果，不實際傳輸）
    [switch]$DryRun,

    # 跳過本地建置與測試 (跳過 npm run build)
    [switch]$NoBuild,

    # 跳過遠端部署後的 tiles-v2 即時編譯
    [switch]$SkipTileCompile,

    # 跳過部署確認提示（適合 CI/CD 自動化）
    [switch]$SkipConfirm,

    # 開箱預設常駐世界觀皮膚 (1: 比奇堡, 2: 吉卜力, 3: 肥鵝美食場；活動檔期仍由 season-theme.json 優先控制)
    [string]$Theme = "3",

    # 選配：Cloudflare Worker AI 閘道網址 (注入 VITE_AI_GATEWAY_URL)
    [string]$AiGatewayUrl = ""
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

# ==============================================================================
# 0) 專案路徑與環境變數解析
# ==============================================================================
$projectRoot = if ($PSScriptRoot) {
    Split-Path -Parent $PSScriptRoot
} else {
    "C:\Users\noel\Documents\gemini\EatWhat2.0"
}

if ([string]::IsNullOrWhiteSpace($Source)) {
    $Source = $projectRoot
}

if (-not (Test-Path -LiteralPath $Source -PathType Container)) {
    Write-Error "來源專案路徑不存在或不是目錄：$Source"
    exit 1
}
$srcRoot = (Resolve-Path -LiteralPath $Source).Path.TrimEnd('\', '/')

if ([string]::IsNullOrWhiteSpace($Remote)) {
    $Remote = if ($env:DEPLOY_REMOTE) { $env:DEPLOY_REMOTE } else { "" }
}
if ([string]::IsNullOrWhiteSpace($Destination)) {
    $Destination = if ($env:DEPLOY_DESTINATION) { $env:DEPLOY_DESTINATION } else { "/usr/share/nginx/eatwhat" }
}
if ($Port -le 0) {
    $Port = if ($env:DEPLOY_SSH_PORT) { [int]$env:DEPLOY_SSH_PORT } else { 22 }
}
if ([string]::IsNullOrWhiteSpace($Password)) {
    $Password = if ($env:DEPLOY_SSH_PASSWORD) { $env:DEPLOY_SSH_PASSWORD } else { "" }
}
if ([string]::IsNullOrWhiteSpace($PostCommand)) {
    $PostCommand = if ($env:DEPLOY_POST_COMMAND) { $env:DEPLOY_POST_COMMAND } else { "" }
}
if ([string]::IsNullOrWhiteSpace($AiGatewayUrl) -and $env:VITE_AI_GATEWAY_URL) {
    $AiGatewayUrl = $env:VITE_AI_GATEWAY_URL
}

$dest = $Destination.TrimEnd('/')
$destEscaped = $dest.Replace("'", "'\''")

if ([string]::IsNullOrWhiteSpace($Remote)) {
    Write-Host ""
    Write-Host "⚠️  尚未設定遠端連線主機（Remote）。" -ForegroundColor Yellow
    Write-Host "設定方式（任選其一）："
    Write-Host "  1. 設定環境變數：`$env:DEPLOY_REMOTE = 'root@your-server-ip'"
    Write-Host "  2. 執行時帶入參數：.\scripts\scp-deploy.ps1 -Remote 'root@your-server-ip'"
    Write-Host "  3. 若需指定密碼：`$env:DEPLOY_SSH_PASSWORD = 'your-password'"
    Write-Host ""
    exit 1
}

$remoteUser = ""
$remoteHost = $Remote
if ($Remote -match '^(?<u>[^@]+)@(?<h>.+)$') {
    $remoteUser = $Matches['u']
    $remoteHost = $Matches['h']
}

function Resolve-Tool([string]$explicit, [string]$name) {
    if ($explicit -and (Test-Path -LiteralPath $explicit)) { return $explicit }
    $cmd = Get-Command $name -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    return $null
}

$plink = Resolve-Tool $Plink 'plink'
$pscp = Resolve-Tool $Pscp 'pscp'
$usePutty = [bool]($Password -and $plink -and $pscp)
$hasOpenSsh = [bool]((Get-Command ssh -ErrorAction SilentlyContinue) -and (Get-Command scp -ErrorAction SilentlyContinue))

if (-not $usePutty -and -not $hasOpenSsh) {
    Write-Error "找不到 plink/pscp (PuTTY) 或 ssh/scp (OpenSSH)，請確認兩者之一已安裝或加入 PATH。"
    exit 1
}
if ($Password -and -not $usePutty) {
    Write-Warning "已提供密碼，但未偵測到 PuTTY (plink/pscp)，將改用 OpenSSH（需 SSH Key 或終端手動輸入密碼）。"
}

$remoteTarget = $Remote
if ($usePutty) {
    if ($remoteUser) { $remoteTarget = "$remoteUser@$remoteHost" } else { $remoteTarget = $remoteHost }
}

function Invoke-Remote([string]$command, [switch]$Quiet) {
    if ($usePutty) {
        $plinkArgs = @('-ssh', '-P', $Port, '-pw', $Password, '-batch')
        if ($remoteUser) { $plinkArgs += @('-l', $remoteUser) }
        $plinkArgs += @($remoteHost, $command)
        if ($Quiet) { return (& $plink @plinkArgs 2>$null) }
        return (& $plink @plinkArgs)
    }
    else {
        $sshArgs = @('-p', $Port, $Remote, $command)
        if ($Quiet) { return (& ssh @sshArgs 2>$null) }
        return (& ssh @sshArgs)
    }
}

function Send-File([string]$local, [string]$remotePath) {
    if ($usePutty) {
        $pscpArgs = @('-P', $Port, '-pw', $Password, '-batch')
        if ($remoteUser) { $pscpArgs += @('-l', $remoteUser) }
        $pscpArgs += @($local, "${remoteTarget}:$remotePath")
        return (& $pscp @pscpArgs)
    }
    else {
        return (& scp -P $Port -q $local "${Remote}:$remotePath")
    }
}

# ==============================================================================
# 1) 部署前準備、自動化測試與生產建置 (Vitest Prebuild -> tsc -b -> Vite)
# ==============================================================================
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host " 🍽️  EatWhat 2.0 (吃啥 2.0 PWA) 正式機部署作業" -ForegroundColor Cyan
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "專案根目錄：$srcRoot"
Write-Host "遠端目標主機：${Remote}:${dest} (Port $Port)"
Write-Host "部署模式：$(if ($DeployAll) { '全專案目錄 (Full Project)' } else { '靜態產物 + 2.0 瓦片編譯器 (Vite dist/)' })"
Write-Host "認證模式：$(if ($usePutty) { 'PuTTY (plink/pscp 帶密碼)' } else { 'OpenSSH (金鑰/互動驗證)' })"
Write-Host "更新比對：$(if ($Force) { '強制覆蓋 (Force)' } elseif ($DryRun) { '模擬測試 (Dry-Run)' } else { '智慧增量比對 (Incremental MD5)' })"
Write-Host ""

$distPath = Join-Path $srcRoot "dist"
if (-not $NoBuild) {
    $themeKey = switch ($Theme.ToLower().Trim()) {
        "1" { "theme1" }
        "theme1" { "theme1" }
        "bikini" { "theme1" }
        "2" { "theme2" }
        "theme2" { "theme2" }
        "ghibli" { "theme2" }
        default { "theme3" }
    }
    $themeName = switch ($themeKey) {
        "theme1" { "比奇堡冒險大世界 (Theme 1)" }
        "theme2" { "吉卜力手繪水彩奇幻島 (Theme 2)" }
        default { "肥鵝美食場 (Theme 3)" }
    }
    Write-Host "🎨 預設開箱世界觀：$themeName [$themeKey]" -ForegroundColor Cyan
    $env:VITE_APP_THEME = $themeKey

    if (-not [string]::IsNullOrWhiteSpace($AiGatewayUrl)) {
        Write-Host "🤖 啟用雲端 AI 閘道：$AiGatewayUrl" -ForegroundColor Cyan
        $env:VITE_AI_GATEWAY_URL = $AiGatewayUrl
    }

    Write-Host "🧪 執行 Vitest 測試把關與 Vite 生產打包 (npm run build)…" -ForegroundColor Yellow
    & npm run build --prefix $srcRoot
    if ($LASTEXITCODE -ne 0) {
        Write-Error "測試或 npm run build 建置失敗！已終止部署流程。"
        exit 1
    }
    Write-Host "✓ 測試全數通過且 Vite 2.0 生產包打包完成！`n" -ForegroundColor Green
}

# 整理 2.0 生產環境組件：移除本機 tiles / tiles-v2 (保護正式機爬蟲資料)，複製 tile-compiler 與 PM2 設定
Write-Host "📋 整理 2.0 生產環境組件 (tile-compiler.mjs + ecosystem.config.cjs)…" -ForegroundColor DarkGray

foreach ($protectedDir in @("tiles", "tiles-v2")) {
    $distProtected = Join-Path $distPath $protectedDir
    if (Test-Path -LiteralPath $distProtected) {
        Remove-Item -LiteralPath $distProtected -Recurse -Force
    }
}

$distScripts = Join-Path $distPath "scripts"
if (-not (Test-Path -LiteralPath $distScripts)) {
    New-Item -ItemType Directory -Path $distScripts -Force | Out-Null
}
foreach ($scriptName in @("tile-compiler.mjs", "room-server.mjs", "roomEngine.mjs")) {
    $sPath = Join-Path $srcRoot "scripts\$scriptName"
    if (Test-Path -LiteralPath $sPath) {
        Copy-Item -LiteralPath $sPath -Destination (Join-Path $distScripts $scriptName) -Force
    }
}
$ecoSrc = Join-Path $srcRoot "ecosystem.config.cjs"
if (Test-Path -LiteralPath $ecoSrc) {
    Copy-Item -LiteralPath $ecoSrc -Destination (Join-Path $distPath "ecosystem.config.cjs") -Force
}

$syncSource = if ($DeployAll) { $srcRoot } else { $distPath }

if (-not (Test-Path -LiteralPath $syncSource -PathType Container)) {
    Write-Error "待同步目錄不存在：$syncSource (請先確認 npm run build 是否成功產出 dist)"
    exit 1
}

# ==============================================================================
# 2) 取得遠端檔案狀態與 MD5 Hash 清單 (略過 tiles/ 與 tiles-v2/ 加速比對)
# ==============================================================================
Write-Host "📡 連線至遠端伺服器取得檔案狀態清單…"
$remoteCmd = "cd '$destEscaped' 2>/dev/null && find . -path './tiles' -prune -o -path './tiles-v2' -prune -o -path './backups' -prune -o -type f -exec md5sum {} \; 2>/dev/null"
$remoteLines = @()
try {
    $remoteLines = @(Invoke-Remote $remoteCmd -Quiet)
} catch {
    $remoteLines = @()
}

$remoteMap = @{}
foreach ($line in $remoteLines) {
    if (-not $line) { continue }
    $m = [regex]::Match($line, '^([0-9a-fA-F]{32})\s+\*?(.+)$')
    if (-not $m.Success) { continue }
    $rel = $m.Groups[2].Value.Trim().TrimStart('.', '/')
    $remoteMap[$rel] = $m.Groups[1].Value.ToLower()
}

function Test-Excluded([string]$relPath) {
    # 永遠保護遠端備份、環境變數與本地文件
    if ($relPath -like 'backups/*' -or $relPath -eq 'backups' -or $relPath -like '*.bak') { return $true }
    if ($relPath -eq '.env' -or $relPath -like '.env.*') { return $true }
    if ($relPath -like 'docs/*' -or $relPath -eq 'docs') { return $true }

    # 永遠保護正式機即時爬蟲資料庫 (tiles/ 與 tiles-v2/)，絕不從本機覆蓋
    if ($relPath -like 'tiles/*' -or $relPath -eq 'tiles') { return $true }
    if ($relPath -like 'tiles-v2/*' -or $relPath -eq 'tiles-v2') { return $true }

    if (-not $DeployAll) {
        if ($relPath -like '.git*' -or $relPath -like '.DS_Store*') { return $true }
        return $false
    }

    foreach ($pat in $Exclude) {
        if ([string]::IsNullOrWhiteSpace($pat)) { continue }
        $p = $pat.Trim()
        if ($relPath -like $p -or $relPath -like "$p/*") { return $true }
    }
    return $false
}

# ==============================================================================
# 3) 比對本機與遠端檔案差異
# ==============================================================================
$updated = New-Object System.Collections.Generic.List[string]
Get-ChildItem -LiteralPath $syncSource -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($syncSource.Length).TrimStart('\', '/').Replace('\', '/')
    if (Test-Excluded $rel) { return }
    if ($Force) {
        $updated.Add($rel)
        return
    }

    $rHash = $remoteMap[$rel]
    if (-not $rHash) {
        $updated.Add($rel)
        return
    }

    $localHash = (Get-FileHash -LiteralPath $_.FullName -Algorithm MD5).Hash.ToLower()
    if ($localHash -ne $rHash) {
        $updated.Add($rel)
    }
}

if ($updated.Count -eq 0) {
    Write-Host "`n✨ 遠端站台檔案與本地完全一致，無需上傳任何檔案。" -ForegroundColor Green
    if (-not $DryRun -and $PostCommand) {
        Write-Host "執行遠端維護/重載指令：$PostCommand" -ForegroundColor Yellow
        Invoke-Remote $PostCommand
    }
    exit 0
}

Write-Host "`n📋 本次共有 $($updated.Count) 個檔案需同步至遠端：" -ForegroundColor Yellow
$updated | ForEach-Object { Write-Host "  ➜ $_" }
Write-Host ""

if ($DryRun) {
    Write-Host "🔍 (Dry-Run 模式) 模擬測試結束，未變更遠端任何檔案。" -ForegroundColor Cyan
    exit 0
}

if (-not $SkipConfirm) {
    $confirm = Read-Host "確定要執行 EatWhat 2.0 增量部署至 ${Remote}:${dest} 嗎？[Y/n]"
    if ([string]::IsNullOrWhiteSpace($confirm)) { $confirm = 'Y' }
    if ($confirm -notmatch '^[Yy]') {
        Write-Host "已取消部署程序。"
        exit 0
    }
}

# ==============================================================================
# 4) 遠端站台快照備份 (保留最新 10 份於 backups/)
# ==============================================================================
Write-Host "`n🛡️  備份遠端當前站台關鍵設定至 backups/ …" -ForegroundColor Yellow
$backupCmd = "mkdir -p '$destEscaped/backups' && cd '$destEscaped'" +
' && TS=$(date +%Y%m%d-%H%M%S)' +
' && if [ -f index.html ]; then cp index.html "backups/index.$TS.html.bak"; fi' +
' && if [ -f config/season-theme.json ]; then cp config/season-theme.json "backups/season-theme.$TS.json.bak"; fi' +
' && if [ -f .env ]; then cp .env "backups/.env.$TS.bak"; fi' +
' && ls -t backups/ 2>/dev/null | tail -n +11 | xargs -r -I{} rm -f "backups/{}"' +
' && echo backup-done'
$null = Invoke-Remote $backupCmd -Quiet
Write-Host "✓ 遠端備份完成。" -ForegroundColor Green

# ==============================================================================
# 5) 打包增量更新檔並傳輸
# ==============================================================================
Write-Host "📦 打包增量更新檔 (tar.gz) 並傳輸至伺服器…"
$guid = [guid]::NewGuid().ToString("N")
$tarName = "eatwhat2_deploy_$guid.tar.gz"
$tarFile = Join-Path $env:TEMP $tarName
$listFile = Join-Path $env:TEMP "eatwhat2_list_$guid.txt"

[IO.File]::WriteAllLines($listFile, $updated, (New-Object System.Text.UTF8Encoding($false)))

& tar -C $syncSource -czf $tarFile -T $listFile
if ($LASTEXITCODE -ne 0) {
    Remove-Item -LiteralPath $tarFile, $listFile -Force -ErrorAction SilentlyContinue
    Write-Error "打包更新檔失敗！"
    exit 1
}

$remoteTar = "/tmp/$tarName"
Send-File $tarFile $remoteTar

Write-Host "📂 解壓縮更新檔案至 $dest …"
Invoke-Remote "mkdir -p '$destEscaped' && tar -xzf '$remoteTar' -C '$destEscaped' && rm -f '$remoteTar'"

Remove-Item -LiteralPath $tarFile, $listFile -Force -ErrorAction SilentlyContinue
Write-Host "✓ 檔案部署成功！共更新 $($updated.Count) 個檔案。`n" -ForegroundColor Green

# ==============================================================================
# 6) 遠端即時編譯 2.0 Geohash 瓦片 (/tiles -> /tiles-v2)
# ==============================================================================
if (-not $SkipTileCompile) {
    Write-Host "🛰️  觸發遠端 2.0 瓦片編譯器 (清洗髒字元 + 修復 ID 碰撞 + Geohash 切片至 tiles-v2/)…" -ForegroundColor Yellow
    $compileRemote = "cd '$destEscaped' && if [ -f scripts/tile-compiler.mjs ] && [ -f tiles/manifest.json ]; then RAW_TILES_DIR='$destEscaped/tiles' OUT_TILES_DIR='$destEscaped/tiles-v2' node scripts/tile-compiler.mjs; else echo '__SKIP_NO_RAW_TILES__'; fi"
    $compileOut = Invoke-Remote $compileRemote
    if ($compileOut -match '__SKIP_NO_RAW_TILES__') {
        Write-Host "ℹ️ 遠端尚未偵測到 tiles/manifest.json，已略過即時瓦片編譯。`n" -ForegroundColor DarkGray
    } else {
        Write-Host "✓ 遠端 tiles-v2/ 編譯完成！`n" -ForegroundColor Green
    }
}

# ==============================================================================
# 7) PM2 雙軌服務自動管理 (eatwhat-tile-compiler + eatwhat-scanner)
# ==============================================================================
$pm2Changed = $false
foreach ($f in $updated) {
    if ($f -like 'scripts/*' -or $f -eq 'ecosystem.config.cjs') {
        $pm2Changed = $true
        break
    }
}

if ($pm2Changed -or $Force) {
    Write-Host "🤖 偵測到編譯器或 PM2 配置異動，同步重載遠端 PM2 雙軌排程…" -ForegroundColor Yellow
    $pm2Script = "cd '$destEscaped' && if command -v pm2 >/dev/null 2>&1; then " +
                 "pm2 startOrReload ecosystem.config.cjs --update-env && pm2 save && echo '__PM2_RELOADED__'; " +
                 "else echo '__PM2_NOT_FOUND__'; fi"
    $pm2Out = Invoke-Remote $pm2Script -Quiet
    if ($pm2Out -match '__PM2_RELOADED__') {
        Write-Host "✓ PM2 雙軌排程 (eatwhat-tile-compiler + eatwhat-scanner) 已同步重載並儲存！`n" -ForegroundColor Green
    } elseif ($pm2Out -match '__PM2_NOT_FOUND__') {
        Write-Warning "⚠️ 遠端伺服器未安裝 PM2。若需每小時自動編譯 2.0 瓦片，請在伺服器執行: npm install -g pm2`n"
    } else {
        Write-Host "ℹ️ PM2 狀態回應: $pm2Out`n" -ForegroundColor DarkGray
    }
}

if ($PostCommand) {
    Write-Host "🔄 執行遠端自訂指令：$PostCommand" -ForegroundColor Yellow
    Invoke-Remote $PostCommand
    Write-Host "✓ 遠端指令執行完畢。`n" -ForegroundColor Green
} else {
    Write-Host "💡 靜態檔案與 tiles-v2 已更新，Nginx 將即時供應最新版本。`n" -ForegroundColor DarkGray
}

Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host " 🎉 EatWhat 2.0 正式機部署作業順利完成！" -ForegroundColor Cyan
Write-Host "=======================================================`n"
