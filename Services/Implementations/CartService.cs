


// Services/Implementations/CartService.cs
using Pandit.Models;
using Pandit.Models.DTOs;
using Pandit.Models.ViewModels;
using Pandit.Repositories.Interfaces;
using Pandit.Services.Interfaces;

namespace Pandit.Services.Implementations;

public class CartService : ICartService
{
    private readonly ICartRepository _cartRepository;
    private readonly IProductRepository _productRepository;

    public CartService(ICartRepository cartRepository, IProductRepository productRepository)
    {
        _cartRepository = cartRepository;
        _productRepository = productRepository;
    }

    public async Task<CartResponseViewModel> GetCartAsync(string userId)
    {
        var cart = await _cartRepository.GetCartWithItemsAsync(userId);

        if (cart == null)
        {
            return new CartResponseViewModel
            {
                Success = true,
                Message = "Cart is empty",
                Data = new CartDto { UserId = userId }
            };
        }

        var cartDto = MapCartToDto(cart);

        return new CartResponseViewModel
        {
            Success = true,
            Message = "Cart retrieved successfully",
            Data = cartDto
        };
    }

    public async Task<CartOperationResponseViewModel> AddToCartAsync(string userId, AddToCartDto addToCartDto)
    {
        var product = await _productRepository.GetByIdAsync(addToCartDto.ProductId);

        if (product == null || !product.IsActive)
        {
            return new CartOperationResponseViewModel
            {
                Success = false,
                Message = "Product is not available"
            };
        }

        // Determine variant if selected
        ProductVariant? variant = null;
        if (!string.IsNullOrEmpty(addToCartDto.Color) && !string.IsNullOrEmpty(addToCartDto.Size))
        {
            variant = product.Variants?.FirstOrDefault(v => 
                v.Color.Equals(addToCartDto.Color, StringComparison.OrdinalIgnoreCase) && 
                v.Size.Equals(addToCartDto.Size, StringComparison.OrdinalIgnoreCase));
        }

        // Check stock availability (Variant or Product)
        int availableStock = variant != null ? variant.StockQuantity : product.StockQuantity;
        
        if (availableStock < addToCartDto.Quantity)
        {
            return new CartOperationResponseViewModel
            {
                Success = false,
                Message = $"Only {availableStock} items available in stock"
            };
        }

        // Determine Price
        decimal price = (variant?.PriceOverride) ?? (product.DiscountedPrice ?? product.Price);

        var cart = await GetOrCreateCartAsync(userId);
        
        // Find if the same product with SAME COLOR and SAME SIZE exists in cart
        var existingCartItem = cart.CartItems?.FirstOrDefault(ci => 
            ci.ProductId == addToCartDto.ProductId && 
            ci.SelectedColor == addToCartDto.Color && 
            ci.SelectedSize == addToCartDto.Size);

        if (existingCartItem != null)
        {
            var newQuantity = existingCartItem.Quantity + addToCartDto.Quantity;

            // Check if total quantity exceeds stock
            if (availableStock < newQuantity)
            {
                return new CartOperationResponseViewModel
                {
                    Success = false,
                    Message = $"Cannot add more items. Only {availableStock - existingCartItem.Quantity} more available"
                };
            }

            existingCartItem.Quantity = newQuantity;
            existingCartItem.Price = price;
            await _cartRepository.UpdateCartItemAsync(existingCartItem);
        }
        else
        {
            var cartItem = new CartItem
            {
                CartId = cart.Id,
                ProductId = addToCartDto.ProductId,
                ProductVariantId = variant?.Id,
                Quantity = addToCartDto.Quantity,
                Price = price,
                SelectedColor = addToCartDto.Color,
                SelectedSize = addToCartDto.Size
            };
            await _cartRepository.AddCartItemAsync(cartItem);
        }

        await _cartRepository.SaveChangesAsync();

        return await GetCartSummaryAsync(userId, "Item added to cart successfully");
    }

    public async Task<CartOperationResponseViewModel> UpdateCartItemAsync(string userId, UpdateCartItemDto updateCartDto)
    {
        var cart = await _cartRepository.GetCartByUserIdAsync(userId);

        if (cart == null)
        {
            return new CartOperationResponseViewModel
            {
                Success = false,
                Message = "Cart not found"
            };
        }

        var cartItem = await _cartRepository.GetCartItemByIdAsync(updateCartDto.CartItemId);

        if (cartItem == null || cartItem.CartId != cart.Id)
        {
            return new CartOperationResponseViewModel
            {
                Success = false,
                Message = "Cart item not found"
            };
        }

        var product = await _productRepository.GetByIdAsync(cartItem.ProductId);

        if (product == null || !product.IsActive)
        {
            return new CartOperationResponseViewModel
            {
                Success = false,
                Message = "Product is no longer available"
            };
        }

        if (updateCartDto.Quantity <= 0)
        {
            return await RemoveCartItemAsync(userId, updateCartDto.CartItemId);
        }

        // Determine variant if associated
        ProductVariant? variant = null;
        if (cartItem.ProductVariantId.HasValue)
        {
            variant = product.Variants?.FirstOrDefault(v => v.Id == cartItem.ProductVariantId.Value);
        }

        // Check stock availability (Variant or Product)
        int availableStock = variant != null ? variant.StockQuantity : product.StockQuantity;
        
        if (availableStock < updateCartDto.Quantity)
        {
            return new CartOperationResponseViewModel
            {
                Success = false,
                Message = $"Only {availableStock} items available in stock"
            };
        }

        // Determine Price
        decimal price = (variant?.PriceOverride) ?? (product.DiscountedPrice ?? product.Price);

        cartItem.Quantity = updateCartDto.Quantity;
        cartItem.Price = price; // Update price in case it changed
        await _cartRepository.UpdateCartItemAsync(cartItem);
        await _cartRepository.SaveChangesAsync();

        return await GetCartSummaryAsync(userId, "Cart item updated successfully");
    }

    public async Task<CartOperationResponseViewModel> RemoveCartItemAsync(string userId, int cartItemId)
    {
        var cart = await _cartRepository.GetCartByUserIdAsync(userId);

        if (cart == null)
        {
            return new CartOperationResponseViewModel
            {
                Success = false,
                Message = "Cart not found"
            };
        }

        var cartItem = await _cartRepository.GetCartItemByIdAsync(cartItemId);

        if (cartItem == null || cartItem.CartId != cart.Id)
        {
            return new CartOperationResponseViewModel
            {
                Success = false,
                Message = "Cart item not found"
            };
        }

        await _cartRepository.RemoveCartItemAsync(cartItem);
        await _cartRepository.SaveChangesAsync();

        return await GetCartSummaryAsync(userId, "Item removed from cart");
    }

    public async Task<CartOperationResponseViewModel> ClearCartAsync(string userId)
    {
        var cart = await _cartRepository.GetCartWithItemsAsync(userId);

        if (cart == null || !cart.CartItems.Any())
        {
            return new CartOperationResponseViewModel
            {
                Success = true,
                Message = "Cart is already empty",
                CartItemsCount = 0,
                TotalAmount = 0
            };
        }

        await _cartRepository.ClearCartAsync(userId);
        await _cartRepository.SaveChangesAsync();

        return new CartOperationResponseViewModel
        {
            Success = true,
            Message = "Cart cleared successfully",
            CartItemsCount = 0,
            TotalAmount = 0
        };
    }

    public async Task<int> GetCartItemsCountAsync(string userId)
    {
        var cart = await _cartRepository.GetCartWithItemsAsync(userId);
        return cart?.CartItems?.Sum(ci => ci.Quantity) ?? 0;
    }

    public async Task<decimal> GetCartTotalAsync(string userId)
    {
        var cart = await _cartRepository.GetCartWithItemsAsync(userId);
        return cart?.CartItems?.Sum(ci => ci.Quantity * ci.Price) ?? 0;
    }

    private async Task<Cart> GetOrCreateCartAsync(string userId)
    {
        var cart = await _cartRepository.GetCartByUserIdAsync(userId);

        if (cart == null)
        {
            cart = new Cart
            {
                UserId = userId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            await _cartRepository.AddCartAsync(cart);
            await _cartRepository.SaveChangesAsync();
        }

        return cart;
    }

    private async Task<CartOperationResponseViewModel> GetCartSummaryAsync(string userId, string message)
    {
        var cart = await _cartRepository.GetCartWithItemsAsync(userId);

        return new CartOperationResponseViewModel
        {
            Success = true,
            Message = message,
            CartItemsCount = cart?.CartItems?.Sum(ci => ci.Quantity) ?? 0,
            TotalAmount = cart?.CartItems?.Sum(ci => ci.Quantity * ci.Price) ?? 0
        };
    }

    private CartDto MapCartToDto(Cart cart)
    {
        var cartItems = cart.CartItems?
            .Where(ci => ci.Product != null && ci.Product.IsActive)
            .ToList() ?? new List<CartItem>();

        return new CartDto
        {
            Id = cart.Id,
            UserId = cart.UserId,
            TotalAmount = cartItems.Sum(ci => ci.Quantity * ci.Price),
            TotalItems = cartItems.Sum(ci => ci.Quantity),
            CartItems = cartItems.Select(ci => new CartItemDto
            {
                Id = ci.Id,
                ProductId = ci.ProductId,
                ProductName = ci.Product?.Name ?? "Unknown Product",
                ProductImageUrl = ci.ProductVariant?.ImageUrl ?? ci.Product?.ImageUrl ?? string.Empty,
                Price = ci.Price,
                Quantity = ci.Quantity,
                SubTotal = ci.Quantity * ci.Price,
                Color = ci.SelectedColor,
                Size = ci.SelectedSize
            }).ToList()
        };
    }
}




