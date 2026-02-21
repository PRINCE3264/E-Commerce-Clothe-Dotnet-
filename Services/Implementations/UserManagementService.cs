
//// Services/Implementations/UserManagementService.cs
//using Microsoft.AspNetCore.Identity;
//using Microsoft.EntityFrameworkCore;
//using Microsoft.Extensions.Logging;
//using Pandit.Models;
//using Pandit.Models.DTOs;
//using Pandit.Services.Interfaces;
//using System;
//using System.Collections.Generic;
//using System.Linq;
//using System.Threading.Tasks;

//namespace Pandit.Services.Implementations
//{
//    public class UserManagementService : IUserManagementService
//    {
//        private readonly UserManager<ApplicationUser> _userManager;
//        private readonly RoleManager<IdentityRole> _roleManager;
//        private readonly ILogger<UserManagementService> _logger;

//        public UserManagementService(
//            UserManager<ApplicationUser> userManager,
//            RoleManager<IdentityRole> roleManager,
//            ILogger<UserManagementService> logger)
//        {
//            _userManager = userManager;
//            _roleManager = roleManager;
//            _logger = logger;
//        }

//        public Task<bool> ChangeUserRoleAsync(string userId, string role)
//        {
//            throw new NotImplementedException();
//        }

//        public Task<UserDto> CreateUserAsync(CreateUserDto createUserDto)
//        {
//            throw new NotImplementedException();
//        }

//        public Task<bool> DeleteUserAsync(string userId)
//        {
//            throw new NotImplementedException();
//        }

//        public Task<List<RoleDto>> GetAllRolesAsync()
//        {
//            throw new NotImplementedException();
//        }

//        public async Task<List<UserDto>> GetAllUsersAsync()
//        {
//            try
//            {
//                var users = await _userManager.Users.ToListAsync();
//                var userDtos = new List<UserDto>();

//                foreach (var user in users)
//                {
//                    var roles = await _userManager.GetRolesAsync(user);
//                    userDtos.Add(new UserDto
//                    {
//                        Id = user.Id,
//                        UserName = user.UserName,
//                        Email = user.Email,
//                        PhoneNumber = user.PhoneNumber,
//                        FirstName = user.FirstName,
//                        LastName = user.LastName,
//                        FullName = user.GetFullName(),
//                        IsActive = user.IsActive,
//                        EmailConfirmed = user.EmailConfirmed,
//                        CreatedAt = user.CreatedAt,
//                        Roles = roles.ToList()
//                    });
//                }

//                return userDtos;
//            }
//            catch (Exception ex)
//            {
//                _logger.LogError(ex, "Error getting all users");
//                throw;
//            }
//        }

//        public Task<UserDto> GetUserByIdAsync(string userId)
//        {
//            throw new NotImplementedException();
//        }

//        public Task<bool> ToggleUserStatusAsync(string userId)
//        {
//            throw new NotImplementedException();
//        }

//        public Task<bool> UpdateUserAsync(string userId, UpdateUserDto updateUserDto)
//        {
//            throw new NotImplementedException();
//        }

//        // Implement other methods...
//    }
//}