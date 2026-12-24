import type { CharacterFormState } from '../types/arc';
import { emptyForm } from '../types/arc';

const KEY = 'triangle-agency-character';

// Older saves use the original translated labels as keys.
const qualityRenames = {
  '专注': '洞察',
  '活力': '进取',
  '坚毅': '执着',
  '诡秘': '隐秘',
};

const abilityRenames = {
  '「再说一遍？」': '再说一遍？',
  '「那边是什么？」': '那边是什么？',
  '你或许也喜欢…': '猜您喜欢……',
  '「还要来点吗？」': '您还要再来点儿吗？',
  '通用受体': '万能受体',
  '「我们有的是时间。」': '我们有的是时间。',
  '回忆过去': '忆往昔',
  '「我掩护你！」': '我掩护你！',
  '快速拔枪': '拔枪速射',
  '明火携带': '公开持枪',
  '午睡时光': '午睡时间',
  '「我知道捷径！」': '我知道一条近路！',
  '继续前行……': '只管继续走……',
  '旋转云台': '万向回旋',
  '「没打中！」': '没打中！',
  '无拘': '无拘无束',
};

function restoreForm(parsed: Partial<CharacterFormState>): CharacterFormState {
  const form = { ...emptyForm(), ...parsed };
  const scores: Record<string, number> = { ...form.qualityScores };
  const answers = { ...form.abilityAnswers };
  for (const [oldName, name] of Object.entries(qualityRenames)) {
    if (oldName in scores) scores[name] ??= scores[oldName];
    delete scores[oldName];
  }
  for (const [oldName, name] of Object.entries(abilityRenames)) {
    if (oldName in answers) answers[name] ??= answers[oldName];
    delete answers[oldName];
  }
  return { ...form, qualityScores: { ...emptyForm().qualityScores, ...scores }, abilityAnswers: answers };
}

export function loadForm(): CharacterFormState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyForm();
    const parsed = JSON.parse(raw);
    return restoreForm(parsed);
  } catch {
    return emptyForm();
  }
}

export function saveForm(state: CharacterFormState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function clearForm(): void {
  localStorage.removeItem(KEY);
}

export function exportJson(state: CharacterFormState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = state.characterName
    ? `${state.characterName}-角色存档.json`
    : 'triangle-agency-character.json';
  a.click();
  URL.revokeObjectURL(url);
}

export function importJson(): Promise<CharacterFormState> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return reject(new Error('No file'));
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result as string);
          resolve(restoreForm(parsed));
        } catch {
          reject(new Error('Invalid JSON'));
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });
}
