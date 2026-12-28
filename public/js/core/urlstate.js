/**
 * URL 参数编解码：支持把预算、目标与当前配置单编码进分享链接
 */
import {
  BUDGET_MIN, BUDGET_MAX, PROFILES, DEFAULT_INPUT,
  normalizeResolution, normalizePreference, getProfile,
} from './profiles.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function decodeShareParams(search) {
  const params = new URLSearchParams(search || '');
  const out = {};

  if (params.has('budget')) {
    const budget = Math.round(Number(params.get('budget')));
    if (Number.isFinite(budget) && budget > 0) out.budget = clamp(budget, BUDGET_MIN, BUDGET_MAX);
  }
  let profileId;
  if (params.has('profile') && PROFILES[params.get('profile')]) {
    profileId = params.get('profile');
    out.profileId = profileId;
  }
  const effectiveProfile = profileId || DEFAULT_INPUT.profileId;
  if (params.has('res')) out.resolution = normalizeResolution(params.get('res'), effectiveProfile);
  if (params.has('pref')) out.preference = normalizePreference(params.get('pref'));
  if (params.has('c')) out.buildCsv = params.get('c');
  return out;
}

export function encodeShareParams({ budget, profileId, resolution, preference, build }) {
  const profile = getProfile(profileId);
  const params = new URLSearchParams();
  params.set('budget', String(budget));
  params.set('profile', profile.id);
  params.set('res', normalizeResolution(resolution, profile.id));
  params.set('pref', normalizePreference(preference));
  if (build) {
    const keys = ['cpu', 'mobo', 'gpu', 'ram', 'ssd', 'psu', 'cooler', 'case'];
    params.set('c', keys.map((key) => build[key].id).join(','));
  }
  return params.toString();
}
