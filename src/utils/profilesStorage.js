const PROFILES_STORAGE_KEY = 'fitmetrics_profiles_v1';
const LEGACY_HISTORY_KEY = 'bmiHistory';

export const DEFAULT_FORM_VALUES = {
    unit: 'metric',
    age: '',
    gender: 'male',
    height: '',
    heightFeet: '',
    heightInches: '',
    weight: '',
    targetWeight: '',
    activity: '1.55',
    goalMode: 'maintain',
    macroPreset: 'balanced',
    neck: '',
    waist: '',
    hip: '',
};

export function createProfile(name, id = `prof_${Date.now()}`) {
    return {
        id,
        name: name.trim() || 'Profile',
        inputs: { ...DEFAULT_FORM_VALUES },
        history: [],
    };
}

export function loadProfilesState() {
    try {
        const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed?.profiles) && parsed.profiles.length > 0) {
                const activeExists = parsed.profiles.some((p) => p.id === parsed.activeProfileId);
                return {
                    profiles: parsed.profiles,
                    activeProfileId: activeExists ? parsed.activeProfileId : parsed.profiles[0].id,
                };
            }
        }

        // Migrate legacy history if present
        let legacyHistory = [];
        try {
            const legacyRaw = localStorage.getItem(LEGACY_HISTORY_KEY);
            if (legacyRaw) {
                const parsedLegacy = JSON.parse(legacyRaw);
                if (Array.isArray(parsedLegacy)) legacyHistory = parsedLegacy;
            }
        } catch {
            legacyHistory = [];
        }

        const initial = {
            id: 'default',
            name: 'Personal',
            inputs: { ...DEFAULT_FORM_VALUES },
            history: legacyHistory,
        };
        return {
            profiles: [initial],
            activeProfileId: initial.id,
        };
    } catch {
        const fallback = createProfile('Personal', 'default');
        return {
            profiles: [fallback],
            activeProfileId: fallback.id,
        };
    }
}

export function saveProfilesState(state) {
    try {
        localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(state));
    } catch {
        // Ignore storage quota errors
    }
}
