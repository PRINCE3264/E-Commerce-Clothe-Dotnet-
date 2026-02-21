
// Repositories/Interfaces/ICartRepository.cs
using Pandit.Models;

namespace Pandit.Repositories.Interfaces;

public interface ICartRepository
{
    Task<Cart> GetCartByUserIdAsync(string userId);
    Task<Cart> GetCartWithItemsAsync(string userId);
    Task<CartItem> GetCartItemAsync(int cartId, int productId);
    Task<CartItem> GetCartItemByIdAsync(int cartItemId); // Added for cart item removal
    Task AddCartAsync(Cart cart); // Added this method
    Task AddCartItemAsync(CartItem cartItem);
    Task UpdateCartItemAsync(CartItem cartItem);
    Task RemoveCartItemAsync(CartItem cartItem);
    Task ClearCartAsync(string userId);
    Task<bool> SaveChangesAsync();
}
