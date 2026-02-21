using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using Pandit.Models.DTOs;
using Pandit.Services.Interfaces;
using System;
using System.IO;
using System.Threading.Tasks;

namespace Pandit.Services.Implementations
{
    public class ProfileService : IProfileService
    {
        private readonly ApplicationDbContext _db;
        private readonly IWebHostEnvironment _env;

        public ProfileService(ApplicationDbContext db, IWebHostEnvironment env)
        {
            _db = db;
            _env = env;
        }

        // =====================================
        // CHECK PROFILE EXISTS
        // =====================================
        public async Task<bool> ProfileExistsAsync(string userId)
        {
            return await _db.UserProfiles.AnyAsync(x => x.UserId == userId);
        }

        // =====================================
        // GET PROFILE
        // =====================================
        public async Task<UserProfile?> GetProfileAsync(string userId)
        {
            return await _db.UserProfiles
                .FirstOrDefaultAsync(x => x.UserId == userId);
        }

        // =====================================
        // CREATE PROFILE
        // =====================================
        public async Task<UserProfile> CreateProfileAsync(
            string userId,
            CreateProfileDto dto,
            IFormFile? image)
        {
            var profile = new UserProfile
            {
                UserId = userId,
                FullName = dto.FullName,
                Phone = dto.Phone,
                AddressLine = dto.AddressLine,
                City = dto.City,
                State = dto.State,
                PostalCode = dto.PostalCode,
                Country = dto.Country,
                ProfileImagePath = await SaveImageAsync(image)
            };

            _db.UserProfiles.Add(profile);
            await _db.SaveChangesAsync();

            return profile;
        }

        // =====================================
        // UPDATE PROFILE
        // =====================================
        public async Task<UserProfile?> UpdateProfileAsync(
            string userId,
            CreateProfileDto dto,
            IFormFile? image)
        {
            var profile = await GetProfileAsync(userId);
            
            if (profile == null)
            {
                profile = new UserProfile
                {
                    UserId = userId,
                    FullName = dto.FullName,
                    Phone = dto.Phone,
                    AddressLine = dto.AddressLine,
                    City = dto.City,
                    State = dto.State,
                    PostalCode = dto.PostalCode,
                    Country = dto.Country,
                    ProfileImagePath = await SaveImageAsync(image)
                };
                _db.UserProfiles.Add(profile);
            }
            else
            {
                profile.FullName = dto.FullName;
                profile.Phone = dto.Phone;
                profile.AddressLine = dto.AddressLine;
                profile.City = dto.City;
                profile.State = dto.State;
                profile.PostalCode = dto.PostalCode;
                profile.Country = dto.Country;

                if (image != null && image.Length > 0)
                {
                    profile.ProfileImagePath = await SaveImageAsync(image);
                }
            }

            await _db.SaveChangesAsync();
            return profile;
        }

        // =====================================
        // DELETE PROFILE
        // =====================================
        public async Task<bool> DeleteProfileAsync(string userId)
        {
            var profile = await GetProfileAsync(userId);
            if (profile == null)
                return false;

            _db.UserProfiles.Remove(profile);
            await _db.SaveChangesAsync();
            return true;
        }

        // =====================================
        // SAVE IMAGE (PRIVATE)
        // =====================================
        //private async Task<string?> SaveImageAsync(IFormFile? image)
        //{
        //    if (image == null || image.Length == 0)
        //        return null;

        //    var folder = Path.Combine(_env.WebRootPath, "profiles");

        //    if (!Directory.Exists(folder))
        //        Directory.CreateDirectory(folder);

        //    var fileName = Guid.NewGuid() + Path.GetExtension(image.FileName);
        //    var path = Path.Combine(folder, fileName);

        //    using var stream = new FileStream(path, FileMode.Create);
        //    await image.CopyToAsync(stream);

        //    // IMPORTANT: must start with '/'
        //    return "/profiles/" + fileName;
        //}


        private async Task<string?> SaveImageAsync(IFormFile? image)
        {
            if (image == null || image.Length == 0)
                return null;

            var folder = Path.Combine(_env.WebRootPath, "profiles");

            if (!Directory.Exists(folder))
                Directory.CreateDirectory(folder);

            var fileName = Guid.NewGuid() + Path.GetExtension(image.FileName);
            var filePath = Path.Combine(folder, fileName);

            using var stream = new FileStream(filePath, FileMode.Create);
            await image.CopyToAsync(stream);

            // MUST start with /
            return "/profiles/" + fileName;
        }

    }
}
