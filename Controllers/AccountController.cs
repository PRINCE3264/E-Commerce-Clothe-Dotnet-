using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using System.Security.Claims;

namespace Pandit.Controllers
{
    public class AccountController : Controller
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly SignInManager<ApplicationUser> _signInManager;

        // ================= CONSTRUCTOR =================
        private readonly ApplicationDbContext _context;

        public AccountController(
            UserManager<ApplicationUser> userManager,
            SignInManager<ApplicationUser> signInManager,
            ApplicationDbContext context)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _context = context;
        }

        // ================= VIEWS =================
        public IActionResult Login()
        {
            return View();
        }

        public IActionResult Register()
        {
            return View();
        }

        // ================= REGISTER =================
        [HttpPost]
        public async Task<IActionResult> Register(RegisterVM model)
        {
            if (!ModelState.IsValid)
                return View(model);

            var user = new ApplicationUser
            {
                UserName = model.Email,
                Email = model.Email,
                PhoneNumber = model.PhoneNumber,
                FullName = model.FullName,

                // address optional
                AddressLine = model.AddressLine,
                City = model.City,
                State = model.State,
                PostalCode = model.PostalCode,
                Country = model.Country
            };

            var result = await _userManager.CreateAsync(user, model.Password);

            if (!result.Succeeded)
            {
                foreach (var error in result.Errors)
                    ModelState.AddModelError("", error.Description);

                return View(model);
            }

            // default role
            await _userManager.AddToRoleAsync(user, "User");

            return RedirectToAction("Login");
        }

        // ================= LOGIN + ROLE REDIRECT =================
        [HttpPost]
        public async Task<IActionResult> Login(LoginVM model)
        {
            if (!ModelState.IsValid)
                return View(model);

            var result = await _signInManager.PasswordSignInAsync(
                model.Email,
                model.Password,
                isPersistent: false,
                lockoutOnFailure: false
            );

            if (!result.Succeeded)
            {
                ModelState.AddModelError("", "Invalid login attempt");
                return View(model);
            }

            var user = await _userManager.FindByEmailAsync(model.Email);
            var roles = await _userManager.GetRolesAsync(user);

            // 🔐 ROLE BASED REDIRECT
            if (roles.Contains("Admin"))
            {
                return RedirectToAction("Index", "Dashboard", new { area = "Admin" });
            }

            return RedirectToAction("Index", "Home");
        }

        // ================= LOGOUT =================
        public async Task<IActionResult> Logout()
        {
            await _signInManager.SignOutAsync();
            return RedirectToAction("Login");
        }
        // ================= ADDRESSES =================
        [Authorize(AuthenticationSchemes = "Identity.Application")]
        [HttpGet]
        public IActionResult Address()
        {
            return RedirectToAction("Addresses");
        }

        [Authorize(AuthenticationSchemes = "Identity.Application")]
        [HttpGet]
        public async Task<IActionResult> Addresses()
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null) return RedirectToAction("Login");

            var addresses = await _context.Addresses
                .Where(a => a.UserId == user.Id)
                .ToListAsync();

            return View(addresses);
        }

        [Authorize(AuthenticationSchemes = "Identity.Application")]
        [HttpPost]
        public async Task<IActionResult> AddAddress(Pandit.Models.Address model)
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null) return RedirectToAction("Login");

            // Manually remove User and UserId from ModelState as they are set server-side
            ModelState.Remove("User");
            ModelState.Remove("UserId");

            // 🛑 CHECK ADDRESS LIMIT (Max 2)
            var currentCount = await _context.Addresses.CountAsync(a => a.UserId == user.Id);
            if (currentCount >= 2)
            {
                ModelState.AddModelError("", "You cannot add more than 2 addresses.");
            }

            if (!ModelState.IsValid)
            {
                var addresses = await _context.Addresses
                    .Where(a => a.UserId == user.Id)
                    .ToListAsync();
                
                 return View("Addresses", addresses);
            }

            model.UserId = user.Id;
            model.User = null; 
            
            _context.Addresses.Add(model);
            await _context.SaveChangesAsync();

            return RedirectToAction("Addresses");
        }

        [Authorize(AuthenticationSchemes = "Identity.Application")]
        [HttpPost]
        public async Task<IActionResult> DeleteAddress(int id)
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null) return RedirectToAction("Login");

            var address = await _context.Addresses
                .FirstOrDefaultAsync(a => a.Id == id && a.UserId == user.Id);

            if (address != null)
            {
                _context.Addresses.Remove(address);
                await _context.SaveChangesAsync();
            }

            return RedirectToAction("Addresses");
            return RedirectToAction("Addresses");
        }

        [Authorize(AuthenticationSchemes = "Identity.Application")]
        [HttpGet]
        public async Task<IActionResult> EditAddress(int id)
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null) return RedirectToAction("Login");

            var address = await _context.Addresses
                .FirstOrDefaultAsync(a => a.Id == id && a.UserId == user.Id);

            if (address == null) return NotFound();

            // Return partial view for modal if requested via AJAX, else return View (not implemented yet)
            // For now, we will use this to populate the modal in the main view logic or return JSON
            return Ok(address);
        }

        [Authorize(AuthenticationSchemes = "Identity.Application")]
        [HttpPost]
        public async Task<IActionResult> EditAddress(Pandit.Models.Address model)
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null) return RedirectToAction("Login");

            // Remove User/UserId validation
            ModelState.Remove("User");
            ModelState.Remove("UserId");

            if (!ModelState.IsValid)
            {
               return RedirectToAction("Addresses"); // TODO: Handle errors better (e.g. TempData)
            }

            var address = await _context.Addresses
                .FirstOrDefaultAsync(a => a.Id == model.Id && a.UserId == user.Id);

            if (address != null)
            {
                address.FullName = model.FullName;
                address.Phone = model.Phone;
                address.AddressLine = model.AddressLine;
                address.City = model.City;
                address.State = model.State;
                address.PostalCode = model.PostalCode;
                address.Country = model.Country;

                _context.Addresses.Update(address);
                await _context.SaveChangesAsync();
            }

            return RedirectToAction("Addresses");
        }

    }
}
