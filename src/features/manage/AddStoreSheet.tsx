import React, { useState } from 'react';
import { BottomSheet } from '@/shared/ui/BottomSheet';
import { db } from '@/shared/db';
import type { MealTime, Store } from '@/shared/types';

interface AddStoreSheetProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCoords?: { lat: number; lng: number };
}

const MEAL_OPTIONS: { id: MealTime; label: string }[] = [
  { id: 'breakfast', label: '🍳 早餐' },
  { id: 'lunch', label: '🍱 午餐' },
  { id: 'teatime', label: '☕ 下午茶' },
  { id: 'dinner', label: '🍲 晚餐' },
  { id: 'late_night', label: '🍢 宵夜' },
];

export const AddStoreSheet: React.FC<AddStoreSheetProps> = ({ isOpen, onClose, defaultCoords }) => {
  const [name, setName] = useState('');
  const [cuisine, setCuisine] = useState('台式小吃');
  const [address, setAddress] = useState('');
  const [priceLevel, setPriceLevel] = useState(2);
  const [mealTimes, setMealTimes] = useState<MealTime[]>(['lunch', 'dinner']);
  const [note, setNote] = useState('');

  const toggleMeal = (id: MealTime) => {
    setMealTimes((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const now = Date.now();
    const newStore: Store = {
      id: `manual-${now}`,
      name: name.trim(),
      latitude: defaultCoords?.lat ?? 25.0085,
      longitude: defaultCoords?.lng ?? 121.4595,
      address: address.trim() || '私房巷弄美食',
      source: 'manual',
      rating: 4.6,
      ratingCount: 1,
      priceLevel,
      mealTimes: mealTimes.length > 0 ? mealTimes : ['lunch', 'dinner'],
      cuisineTypes: [cuisine.trim() || '私房推薦'],
      menuItems: [],
      isFavorite: true,
      isBlacklisted: false,
      isVisited: false,
      userNote: note.trim() || undefined,
      userTags: ['自建私房愛店'],
      verificationStatus: 'verified',
      createdAt: now,
      updatedAt: now,
    };

    await db.stores.put(newStore);
    setName('');
    setAddress('');
    setNote('');
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="➕ 新增私房口袋愛店">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1">
          <label className="text-xs font-extrabold">店名 *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例：巷口無名乾麵、阿婆臭豆腐"
            className="surface-card w-full rounded-xl px-3 py-2.5 text-xs outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="text-xs font-extrabold">料理菜系</label>
            <input
              type="text"
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              placeholder="台式小吃 / 拉麵 / 咖啡"
              className="surface-card w-full rounded-xl px-3 py-2.5 text-xs outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-extrabold">均消價位</label>
            <select
              value={priceLevel}
              onChange={(e) => setPriceLevel(Number(e.target.value))}
              className="surface-card w-full rounded-xl px-3 py-2.5 text-xs outline-none"
            >
              <option value={1}>$ 平價 ($120內)</option>
              <option value={2}>$$ 中等 ($120~$280)</option>
              <option value={3}>$$$ 聚餐 ($280~$600)</option>
              <option value={4}>$$$$ 慶祝 ($600+)</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-extrabold">地址 / 地標提示</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="例：板橋區文化路一段巷內"
            className="surface-card w-full rounded-xl px-3 py-2.5 text-xs outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-extrabold">適合餐期</label>
          <div className="flex flex-wrap gap-1.5">
            {MEAL_OPTIONS.map((m) => {
              const active = mealTimes.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleMeal(m.id)}
                  className="rounded-full px-3 py-1 text-xs font-bold"
                  style={{
                    backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-card)',
                    color: active ? '#fff' : 'var(--text-sub)',
                  }}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-extrabold">💬 私房點餐筆記</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="例：辣油必加、湯可以免費續"
            className="surface-card w-full rounded-xl px-3 py-2.5 text-xs outline-none"
          />
        </div>

        <button type="submit" className="brand-btn w-full rounded-2xl py-3 text-xs font-black">
          ✨ 收入我的私房口袋名單
        </button>
      </form>
    </BottomSheet>
  );
};
