import React, { useState } from 'react';
import { FiUserPlus, FiUsers } from 'react-icons/fi';

const ProfileBar = ({
    profiles,
    activeProfileId,
    onSelectProfile,
    onCreateProfile,
    onDeleteProfile,
}) => {
    const [addingProfile, setAddingProfile] = useState(false);
    const [newProfileName, setNewProfileName] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = newProfileName.trim();
        if (!trimmed) return;
        onCreateProfile(trimmed);
        setNewProfileName('');
        setAddingProfile(false);
    };

    return (
        <div className="calc-panel profile-bar">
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

            {addingProfile ? (
                <form className="new-profile-form" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        maxLength={20}
                        placeholder="Profile name..."
                        value={newProfileName}
                        onChange={(e) => setNewProfileName(e.target.value)}
                        autoFocus
                    />
                    <button type="submit" className="btn-mini-save">
                        Add
                    </button>
                    <button
                        type="button"
                        className="btn-mini-cancel"
                        onClick={() => {
                            setAddingProfile(false);
                            setNewProfileName('');
                        }}
                    >
                        Cancel
                    </button>
                </form>
            ) : (
                <button
                    type="button"
                    className="btn-add-profile"
                    onClick={() => setAddingProfile(true)}
                >
                    <FiUserPlus /> New Profile
                </button>
            )}
        </div>
    );
};

export default ProfileBar;
