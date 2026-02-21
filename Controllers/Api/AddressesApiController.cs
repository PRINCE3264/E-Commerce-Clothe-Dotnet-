using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using System.Security.Claims;

namespace Pandit.Controllers.Api
{
    [ApiController]
    [Route("api/addresses")]
    [Authorize]
    public class AddressesApiController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AddressesApiController(ApplicationDbContext context)
        {
            _context = context;
        }

        // =========================================
        // GET: /api/addresses/my
        // Returns addresses of logged-in user
        // =========================================
        [HttpGet("my")]
        public async Task<IActionResult> MyAddresses()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            var addresses = await _context.Addresses
                .Where(a => a.UserId == userId)
                .Select(a => new
                {
                    a.Id,
                    a.FullName,
                    a.Phone,
                    a.AddressLine,
                    a.City,
                    a.State,
                    a.PostalCode,
                    a.Country
                })
                .ToListAsync();

            return Ok(new
            {
                success = true,
                data = addresses
            });
        }
    }
}
