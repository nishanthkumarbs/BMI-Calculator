import { beforeEach, describe, expect, it } from 'vitest';
import {
    createProfile,
    loadProfilesState,
    saveProfilesState,
} from './profilesStorage';

function createMemoryStorage() {
    const store = new Map();
    return {
        getItem: (key) => (store.has(key) ? store.get(key) : null),
        setItem: (key, val) => store.set(key, String(val)),
        removeItem: (key) => store.delete(key),
        clear: () => store.clear(),
    };
}

describe('profilesStorage', () => {
    beforeEach(() => {
        globalThis.localStorage = createMemoryStorage();
    });

    it('creates a default Personal profile and migrates legacy bmiHistory', () => {
        globalThis.localStorage.setItem(
            'bmiHistory',
            JSON.stringify([{ id: 1, bmi: 22.5, category: 'Normal' }])
        );

        const state = loadProfilesState();
        expect(state.profiles).toHaveLength(1);
        expect(state.profiles[0].name).toBe('Personal');
        expect(state.profiles[0].history).toHaveLength(1);
        expect(state.profiles[0].history[0].bmi).toBe(22.5);
    });

    it('saves and reloads multiple profiles accurately', () => {
        const personal = createProfile('Personal', 'default');
        const training = createProfile('Bulk Phase', 'bulk_1');
        saveProfilesState({
            profiles: [personal, training],
            activeProfileId: 'bulk_1',
        });

        const reloaded = loadProfilesState();
        expect(reloaded.profiles).toHaveLength(2);
        expect(reloaded.activeProfileId).toBe('bulk_1');
        expect(reloaded.profiles[1].name).toBe('Bulk Phase');
    });
});
