

// Repositories/Implementations/CartRepository.cs
using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using Pandit.Repositories.Interfaces;

namespace Pandit.Repositories.Implementations;

public class CartRepository : ICartRepository
{
    private readonly ApplicationDbContext _context;

    public CartRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task AddCartAsync(Cart cart)
    {
        await _context.Carts.AddAsync(cart);
    }

    public async Task<Cart> GetCartByUserIdAsync(string userId)
    {
        return await _context.Carts
            .FirstOrDefaultAsync(c => c.UserId == userId);
    }

    public async Task<Cart> GetCartWithItemsAsync(string userId)
    {
        return await _context.Carts
            .Include(c => c.CartItems)
                .ThenInclude(ci => ci.Product)
            .Include(c => c.CartItems)
                .ThenInclude(ci => ci.ProductVariant)
            .FirstOrDefaultAsync(c => c.UserId == userId);
    }

    public async Task<CartItem> GetCartItemAsync(int cartId, int productId)
    {
        return await _context.CartItems
            .Include(ci => ci.Product)
            .FirstOrDefaultAsync(ci => ci.CartId == cartId && ci.ProductId == productId);
    }

    public async Task<CartItem> GetCartItemByIdAsync(int cartItemId)
    {
        return await _context.CartItems
            .Include(ci => ci.Product)
            .Include(ci => ci.ProductVariant)
            .FirstOrDefaultAsync(ci => ci.Id == cartItemId);
    }

    public async Task AddCartItemAsync(CartItem cartItem)
    {
        await _context.CartItems.AddAsync(cartItem);
    }

    public async Task UpdateCartItemAsync(CartItem cartItem)
    {
        _context.CartItems.Update(cartItem);
    }

    public async Task RemoveCartItemAsync(CartItem cartItem)
    {
        _context.CartItems.Remove(cartItem);
    }

    public async Task ClearCartAsync(string userId)
    {
        var cart = await GetCartWithItemsAsync(userId);
        if (cart != null && cart.CartItems.Any())
        {
            _context.CartItems.RemoveRange(cart.CartItems);
        }
    }

    public async Task<bool> SaveChangesAsync()
    {
        return await _context.SaveChangesAsync() > 0;
    }
}






//// Repositories/Implementations/CartRepository.cs
//using Microsoft.EntityFrameworkCore;
//using Pandit.Data;
//using Pandit.Models;
//using Pandit.Repositories.Interfaces;


//namespace Pandit.Repositories.Implementations;

//public class CartRepository : ICartRepository
//{
//    private readonly ApplicationDbContext _context;

//    public CartRepository(ApplicationDbContext context)
//    {
//        _context = context;
//    }

//    public async Task AddCartAsync(Cart cart)
//    {
//        await _context.Carts.AddAsync(cart);
//    }

//    public async Task<Cart> GetCartByUserIdAsync(string userId)
//    {
//        return await _context.Carts
//            .FirstOrDefaultAsync(c => c.UserId == userId);
//    }

//    public async Task<Cart> GetCartWithItemsAsync(string userId)
//    {
//        return await _context.Carts
//            .Include(c => c.CartItems)
//                .ThenInclude(ci => ci.Product)
//            .FirstOrDefaultAsync(c => c.UserId == userId);
//    }

//    public async Task<CartItem> GetCartItemAsync(int cartId, int productId)
//    {
//        return await _context.CartItems
//            .Include(ci => ci.Product)
//            .FirstOrDefaultAsync(ci => ci.CartId == cartId && ci.ProductId == productId);
//    }

//    public async Task<CartItem> GetCartItemByIdAsync(int cartItemId)
//    {
//        return await _context.CartItems
//            .Include(ci => ci.Product)
//            .FirstOrDefaultAsync(ci => ci.Id == cartItemId);
//    }

//    public async Task AddCartItemAsync(CartItem cartItem)
//    {
//        await _context.CartItems.AddAsync(cartItem);
//    }

//    public async Task UpdateCartItemAsync(CartItem cartItem)
//    {
//        _context.CartItems.Update(cartItem);
//    }

//    public async Task RemoveCartItemAsync(CartItem cartItem)
//    {
//        _context.CartItems.Remove(cartItem);
//    }

//    public async Task ClearCartAsync(string userId)
//    {
//        var cart = await GetCartWithItemsAsync(userId);
//        if (cart != null && cart.CartItems.Any())
//        {
//            _context.CartItems.RemoveRange(cart.CartItems);
//        }
//    }

//    public async Task<bool> SaveChangesAsync()
//    {
//        return await _context.SaveChangesAsync() > 0;
//    }

//    public Task<CartItem> GetCartItemAsync(int cartId, int productId)
//    {
//        throw new NotImplementedException();
//        //}
//        //public async Task<CartItem> GetCartItemAsync(string cartId, int productId)
//        //{
//        //    return await _context.CartItems
//        //        .Include(ci => ci.Product)
//        //        .FirstOrDefaultAsync(ci => ci.CartId == cartId && ci.ProductId == productId);
//        //}

//    }
//}




