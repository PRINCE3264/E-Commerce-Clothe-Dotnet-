// Controllers/CartController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Models.DTOs; // Change this line
using Pandit.Services.Interfaces;
using System.Security.Claims;

namespace Pandit.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;

    public CartController(ICartService cartService)
    {
        _cartService = cartService;
    }

    [HttpGet]
    public async Task<IActionResult> GetCart()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var result = await _cartService.GetCartAsync(userId);

        if (!result.Success)
            return BadRequest(result);

        return Ok(result);
    }

    [HttpPost("add")]
    public async Task<IActionResult> AddToCart([FromBody] AddToCartDto addToCartDto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var result = await _cartService.AddToCartAsync(userId, addToCartDto);

        if (!result.Success)
            return BadRequest(result);

        return Ok(result);
    }

    [HttpPut("update")]
    public async Task<IActionResult> UpdateCartItem([FromBody] UpdateCartItemDto updateCartDto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var result = await _cartService.UpdateCartItemAsync(userId, updateCartDto);

        if (!result.Success)
            return BadRequest(result);

        return Ok(result);
    }

    [HttpDelete("remove/{cartItemId}")]
    public async Task<IActionResult> RemoveCartItem(int cartItemId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var result = await _cartService.RemoveCartItemAsync(userId, cartItemId);

        if (!result.Success)
            return BadRequest(result);

        return Ok(result);
    }

    [HttpDelete("clear")]
    public async Task<IActionResult> ClearCart()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var result = await _cartService.ClearCartAsync(userId);

        return Ok(result);
    }

    [HttpGet("count")]
    public async Task<IActionResult> GetCartItemsCount()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var count = await _cartService.GetCartItemsCountAsync(userId);
      
        return Ok(new { Count = count });
    }

    [HttpGet("total")]
    public async Task<IActionResult> GetCartTotal()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var total = await _cartService.GetCartTotalAsync(userId);

        return Ok(new { TotalAmount = total });
    }
}