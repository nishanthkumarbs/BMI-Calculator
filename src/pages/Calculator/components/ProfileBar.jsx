import React, { useState } from 'react';
import { FiEdit2, FiUserPlus, FiUsers } from 'react-icons/fi';

const ProfileBar = ({
    profiles,
    activeProfileId,
    onSelectProfile,
    onCreateProfile,
    onRenameProfile,
    onDeleteProfile,
}) => {
    const [mode, setMode] = useState(null); // 'add' | 'rename' | null
    const [draftName, setDraftName] = useState('');
    const [profileError, setProfileError] = useState('');

    const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

    const openAdd = () => {
        setMode('add');
        setDraftName('');
        setProfileError('');
    };

    const openRename = () => {
        setMode('rename');
        setDraftName(activeProfile?.name || '');
        setProfileError('');
    };

    const cancelEdit = () => {
        setMode(null);
        setDraftName('');
        setProfileError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = draftName.trim();
        if (!trimmed) {
            setProfileError('Profile name cannot be empty.');
            return;
        }

        const duplicate = profiles.some(
            (p) =>
                p.name.toLowerCase() === trimmed.toLowerCase() &&
                (mode === 'add' || p.id !== activeProfileId)
        );
        if (duplicate) {
            setProfileError(`Profile "${trimmed}" already exists.`);
            return;
        }

        if (mode === 'add') {
            onCreateProfile(trimmed);
        } else if (mode === 'rename') {
            onRenameProfile(activeProfileId, trimmed);
        }
        cancelEdit();
    };

    return (
        <div className="calc-panel profile-bar-wrap">
            <div className="profile-bar">
                <div className="profile-bar-left">
                    <span className="profile-label">
                        <FiUsers /> Profiles
                    </span>
                    <div className="profile-chips">
                        {profiles.map((prof) => (
                            <div
                                key={prof.id}
                                className={`profile-chip ${prof.id === activeProfileId ? 'active' : ''}`}
                            >
                                <button
                                    type="button"
                                    className="profile-chip-btn"
                                    onClick={() => onSelectProfile(prof.id)}
                                >
                                    {prof.name}
                                </button>
                                {prof.id === activeProfileId && (
                                    <button
                                        type="button"
                                        className="profile-chip-edit"
                                        onClick={openRename}
                                        aria-label={`Rename profile ${prof.name}`}
                                        title="Rename active profile"
                                    >
                                        <FiEdit2 size={12} />
                                    </button>
                                )}
                                {profiles.length > 1 && (
                                    <button
                                        type="button"
                                        className="profile-chip-del"
                                        onClick={() => onDeleteProfile(prof.id)}
                                        aria-label={`Delete profile ${prof.name}`}
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {mode ? (
                    <form className="new-profile-form" onSubmit={handleSubmit}>
                        <input
                            type="text"
                            maxLength={24}
                            placeholder={mode === 'rename' ? 'Rename profile...' : 'Profile name...'}
                            aria-label={mode === 'rename' ? 'Rename profile' : 'New profile name'}
                            value={draftName}
                            onChange={(e) => {
                                setDraftName(e.target.value);
                                setProfileError('');
                            }}
                            autoFocus
                        />
                        <button type="submit" className="btn-mini-save">
                            {mode === 'rename' ? 'Save' : 'Add'}
                        </button>
                        <button type="button" className="btn-mini-cancel" onClick={cancelEdit}>
                            Cancel
                        </button>
                    </form>
                ) : (
                    <button type="button" className="btn-add-profile" onClick={openAdd}>
                        <FiUserPlus /> New Profile
                    </button>
                )}
            </div>

            {profileError && (
                <p className="field-error" role="alert">
                    {profileError}
                </p>
            )}
        </div>
    );
};

export default ProfileBar;
