

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Models.DTOs;
using Pandit.Services.Interfaces;
using System.Security.Claims;

namespace Pandit.Controllers.Api
{
    [ApiController]
    [Route("api/profile")]
    [Authorize]
    public class ProfileApiController : ControllerBase
    {
        private readonly IProfileService _profileService;

        public ProfileApiController(IProfileService profileService)
        {
            _profileService = profileService;
        }

        // ===============================
        // 1️⃣ CHECK PROFILE EXISTS
        // ===============================
        [HttpGet("exists")]
        public async Task<IActionResult> ProfileExists()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var exists = await _profileService.ProfileExistsAsync(userId);

            return Ok(new { success = true, profileExists = exists });
        }

        // ===============================
        // 2️⃣ CREATE PROFILE
        // ===============================
        [HttpPost("create")]
        public async Task<IActionResult> CreateProfile(
            [FromForm] CreateProfileDto dto,
            IFormFile? profileImage)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (await _profileService.ProfileExistsAsync(userId))
                return BadRequest(new { success = false, message = "Profile already exists" });

            var profile = await _profileService.CreateProfileAsync(userId, dto, profileImage);

            return Ok(new
            {
                success = true,
                message = "Profile created successfully",
                data = profile
            });
        }

        // ===============================
        // 3️⃣ GET PROFILE
        // ===============================
        [HttpGet]
        public async Task<IActionResult> GetProfile()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var email = User.FindFirstValue(ClaimTypes.Email);

            var profile = await _profileService.GetProfileAsync(userId);

            return Ok(new 
            { 
                success = true, 
                data = profile,
                email = email // Include email at top level
            });
        }

        // ===============================
        // 4️⃣ UPDATE PROFILE
        // ===============================
        [HttpPut("update")]
        public async Task<IActionResult> UpdateProfile(
            [FromForm] CreateProfileDto dto,
            IFormFile? profileImage)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var email = User.FindFirstValue(ClaimTypes.Email);

            var updated = await _profileService.UpdateProfileAsync(
                userId, dto, profileImage
            );

            if (updated == null)
                return BadRequest(new { success = false, message = "Could not update or create profile" });

            return Ok(new
            {
                success = true,
                message = "Profile updated successfully",
                data = updated,
                email = email
            });
        }

        // ===============================
        // 5️⃣ DELETE PROFILE
        // ===============================
        [HttpDelete]
        public async Task<IActionResult> DeleteProfile()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var deleted = await _profileService.DeleteProfileAsync(userId);

            if (!deleted)
                return NotFound(new { success = false, message = "Profile not found" });

            return Ok(new { success = true, message = "Profile deleted" });
        }
    }
}
