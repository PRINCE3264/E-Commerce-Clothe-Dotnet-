using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Services.Interfaces;
using System.Security.Claims;

namespace Pandit.Controllers.Api
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(AuthenticationSchemes = "Bearer,Identity.Application")]
    public class WishlistController : ControllerBase
    {
        private readonly IWishlistService _wishlistService;

        public WishlistController(IWishlistService wishlistService)
        {
            _wishlistService = wishlistService;
        }

        [HttpGet]
        public async Task<IActionResult> GetWishlist()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var items = await _wishlistService.GetUserWishlistAsync(userId);
            return Ok(new { data = items });
        }

        [HttpPost("toggle/{productId}")]
        public async Task<IActionResult> ToggleWishlist(int productId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var added = await _wishlistService.ToggleWishlistAsync(userId, productId);
            return Ok(new { added, message = added ? "Added to wishlist" : "Removed from wishlist" });
        }

        [HttpPost("add/{productId}")]
        public async Task<IActionResult> AddToWishlist(int productId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var success = await _wishlistService.AddToWishlistAsync(userId, productId);
            if (!success) return BadRequest(new { message = "Item already in wishlist" });

            return Ok(new { message = "Added to wishlist" });
        }

        [HttpDelete("remove/{productId}")]
        public async Task<IActionResult> RemoveFromWishlist(int productId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var success = await _wishlistService.RemoveFromWishlistAsync(userId, productId);
            if (!success) return NotFound(new { message = "Item not found in wishlist" });

            return Ok(new { message = "Removed from wishlist" });
        }
    }
}
