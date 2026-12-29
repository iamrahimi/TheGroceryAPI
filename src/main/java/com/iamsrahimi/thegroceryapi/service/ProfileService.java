package com.iamsrahimi.thegroceryapi.service;

import com.iamsrahimi.thegroceryapi.models.Profile;
import com.iamsrahimi.thegroceryapi.repository.ProfileRepository;
import org.springframework.stereotype.Service;


@Service
public class ProfileService
{
    private final ProfileRepository profileRepository;

    public ProfileService(ProfileRepository profileRepository)
    {
        this.profileRepository = profileRepository;
    }

    public Profile create(Profile profile)
    {
        return profileRepository.save(profile);
    }

    public Profile getByUserId(int id) {
        return profileRepository.findById(id).orElseThrow(() ->
            new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND));
    }

    // SECURITY: Use the authenticated user ID rather than trusting the submitted profile ID.
    public Profile update(int id, Profile profile) {
        getByUserId(id);
        profile.setUserId(id);
        return profileRepository.save(profile);
    }
}
