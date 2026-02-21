//using Microsoft.AspNetCore.Http;
//using Pandit.Models;
//using Pandit.Models.DTOs;
//using System.Threading.Tasks;

//namespace Pandit.Services.Interfaces
//{
//    public interface IProfileService
//    {
//        Task<bool> ProfileExistsAsync(string userId);
//        Task<UserProfile> CreateProfileAsync(string userId, CreateProfileDto dto, IFormFile image);
//        Task<UserProfile> GetProfileAsync(string userId);
//        Task UpdateProfileAsync(string? userId, CreateProfileDto dto, IFormFile? profileImage);
//        Task<bool> DeleteProfileAsync(string? userId);
//    }
//}






using Microsoft.AspNetCore.Http;
using Pandit.Models;
using Pandit.Models.DTOs;

namespace Pandit.Services.Interfaces
{
    public interface IProfileService
    {
        Task<bool> ProfileExistsAsync(string userId);
        Task<UserProfile?> GetProfileAsync(string userId);
        Task<UserProfile> CreateProfileAsync(string userId, CreateProfileDto dto, IFormFile? image);
        Task<UserProfile?> UpdateProfileAsync(string userId, CreateProfileDto dto, IFormFile? image);
        Task<bool> DeleteProfileAsync(string userId);
    }
}
