
//// Services/Interfaces/IUserManagementService.cs
//using Pandit.Models.DTOs;

//namespace Pandit.Services.Interfaces
//{
//    public interface IUserManagementService
//    {
//        Task<List<UserDto>> GetAllUsersAsync();
//        Task<UserDto> GetUserByIdAsync(string userId);
//        Task<UserDto> CreateUserAsync(CreateUserDto createUserDto);
//        Task<bool> UpdateUserAsync(string userId, UpdateUserDto updateUserDto);
//        Task<bool> DeleteUserAsync(string userId);
//        Task<bool> ChangeUserRoleAsync(string userId, string role);
//        Task<bool> ToggleUserStatusAsync(string userId);
//        Task<List<RoleDto>> GetAllRolesAsync();
//    }
//}