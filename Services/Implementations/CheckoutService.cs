





////using Microsoft.EntityFrameworkCore;
////using Pandit.Data;
////using Pandit.Models;
////using Pandit.Models.DTOs;
////using Pandit.Models.DTOs.Pandit.Models.DTOs;
////using Pandit.Models.ViewModels;
////using Pandit.Services.Interfaces;

////namespace Pandit.Services.Implementations;

////public class CheckoutService : ICheckoutService
////{
////    private readonly ApplicationDbContext _context;

////    public CheckoutService(ApplicationDbContext context)
////    {
////        _context = context;
////    }

////    public async Task<CheckoutSummaryDto> GetCheckoutSummaryAsync(string userId)
////    {
////        var items = await _context.CartItems
////            .Include(ci => ci.Product)
////            .Include(ci => ci.Cart)
////            .Where(ci => ci.Cart.UserId == userId)
////            .Select(ci => new CheckoutItemDto
////            {
////                ProductId = ci.ProductId,
////                ProductName = ci.Product.Name,
////                Description = ci.Product.Description,

////                // ✅ FIX: string (Product.Sizes) → List<string>
////                Sizes = ci.Product.Sizes
////                    .Split(',', StringSplitOptions.RemoveEmptyEntries)
////                    .ToList(),

////                ProductImage = ci.Product.ImageUrl,
////                Price = ci.Price,
////                Quantity = ci.Quantity,
////                TotalPrice = ci.Price * ci.Quantity
////            })
////            .ToListAsync();

////        if (!items.Any())
////            throw new Exception("Cart is empty");

////        decimal subTotal = items.Sum(i => i.TotalPrice);
////        decimal tax = subTotal * 0.18m;     // 18% GST
////        decimal discount = subTotal > 2000 ? 200 : 0;
////        decimal shipping = subTotal > 1000 ? 0 : 100;

////        return new CheckoutSummaryDto
////        {
////            Items = items,
////            SubTotal = subTotal,
////            Tax = tax,
////            Discount = discount,
////            Shipping = shipping,
////            Total = subTotal + tax + shipping - discount
////        };
////    }

////    public async Task SaveAddressAsync(string userId, AddressDto shippingAddress)
////    {
////        var address = new Address
////        {
////            UserId = userId,
////            FullName = shippingAddress.FullName,
////            AddressLine = shippingAddress.AddressLine,
////            City = shippingAddress.City,
////            State = shippingAddress.State,
////            PostalCode = shippingAddress.PostalCode,
////            PhoneNumber = shippingAddress.PhoneNumber
////        };

////        await _context.Addresses.AddAsync(address);
////        await _context.SaveChangesAsync();
////    }
////}











//using Microsoft.EntityFrameworkCore;
//using Pandit.Data;
//using Pandit.Models;
//using Pandit.Models.DTOs;
//using Pandit.Models.ViewModels;
//using Pandit.Services.Interfaces;

//namespace Pandit.Services.Implementations;

//public class CheckoutService : ICheckoutService
//{
//    private readonly ApplicationDbContext _context;

//    public CheckoutService(ApplicationDbContext context)
//    {
//        _context = context;
//    }

//    public Task CompleteCheckoutAsync(string userId, CheckoutCompleteDto dto)
//    {
//        throw new NotImplementedException();
//    }

//    public async Task<CheckoutSummaryDto> GetCheckoutSummaryAsync(string userId)
//    {
//        var items = await _context.CartItems
//            .Include(ci => ci.Product)
//            .Include(ci => ci.Cart)
//            .Where(ci => ci.Cart.UserId == userId)
//            .Select(ci => new CheckoutItemDto
//            {
//                ProductId = ci.ProductId,
//                ProductName = ci.Product.Name,
//                Description = ci.Product.Description,

//                // ✅ FIX: string (Product.Sizes) → List<string>
//                Sizes = ci.Product.Sizes
//                    .Split(',', StringSplitOptions.RemoveEmptyEntries)
//                    .ToList(),

//                ProductImage = ci.Product.ImageUrl,
//                Price = ci.Price,
//                Quantity = ci.Quantity,
//                TotalPrice = ci.Price * ci.Quantity
//            })
//            .ToListAsync();

//        if (!items.Any())
//            throw new Exception("Cart is empty");

//        decimal subTotal = items.Sum(i => i.TotalPrice);
//        decimal tax = subTotal * 0.18m;     // 18% GST
//        decimal discount = subTotal > 2000 ? 200 : 0;
//        decimal shipping = subTotal > 1000 ? 0 : 100;

//        return new CheckoutSummaryDto
//        {
//            Items = items,
//            SubTotal = subTotal,
//            Tax = tax,
//            Discount = discount,
//            Shipping = shipping,
//            Total = subTotal + tax + shipping - discount
//        };
//    }

//    public async Task SaveAddressAsync(string userId, AddressDto shippingAddress)
//    {
//        var address = new Address
//        {
//            UserId = userId,
//            FullName = shippingAddress.FullName,
//            AddressLine = shippingAddress.AddressLine,
//            City = shippingAddress.City,
//            State = shippingAddress.State,
//            PostalCode = shippingAddress.PostalCode,
//            PhoneNumber = shippingAddress.PhoneNumber
//        };

//        await _context.Addresses.AddAsync(address);
//        await _context.SaveChangesAsync();
//    }
//}




using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using Pandit.Models.DTOs;
using Pandit.Services.Interfaces;

namespace Pandit.Services.Implementations
{
    public class CheckoutService : ICheckoutService
    {
        private readonly ApplicationDbContext _context;

        public CheckoutService(ApplicationDbContext context)
        {
            _context = context;
        }

        // ======================================================
        // 1️⃣ CHECKOUT SUMMARY (BEFORE PAYMENT)
        // ======================================================
        public async Task<CheckoutSummaryDto> GetCheckoutSummaryAsync(string userId)
        {
            var items = await _context.CartItems
                .Include(ci => ci.Product)
                .Include(ci => ci.Cart)
                .Where(ci => ci.Cart.UserId == userId && ci.Product.IsActive)
                .Select(ci => new CheckoutItemDto
                {
                    ProductId = ci.ProductId,
                    ProductName = ci.Product.Name,
                    Description = ci.Product.Description,

                    // string → List<string>
                    Sizes = ci.Product.Sizes
                        .Split(',', StringSplitOptions.RemoveEmptyEntries)
                        .ToList(),
                    
                    Color = ci.SelectedColor,
                    Size = ci.SelectedSize,

                    ProductImage = ci.Product.ImageUrl,
                    Price = ci.Price,
                    Quantity = ci.Quantity,
                    TotalPrice = ci.Price * ci.Quantity
                })
                .ToListAsync();

            if (!items.Any())
                throw new Exception("Cart is empty");

            decimal subTotal = items.Sum(i => i.TotalPrice);
            decimal tax = subTotal * 0.18m;     // 18% GST
            decimal discount = subTotal > 2000 ? 200 : 0;
            decimal shipping = subTotal > 1000 ? 0 : 100;

            return new CheckoutSummaryDto
            {
                Items = items,
                SubTotal = subTotal,
                Tax = tax,
                Discount = discount,
                Shipping = shipping,
                Total = subTotal + tax + shipping - discount
            };
        }

        // ======================================================
        // 2️⃣ COMPLETE CHECKOUT (AFTER PAYMENT SUCCESS)
        // ======================================================
        public async Task<OrderResultDto> CompleteCheckoutAsync(
            string userId,
            CheckoutCompleteDto dto)
        {
            // 🔹 Get cart items
            var cartItems = await _context.CartItems
                .Include(ci => ci.Cart)
                .Where(ci => ci.Cart.UserId == userId)
                .ToListAsync();

            if (!cartItems.Any())
                throw new Exception("Cart is empty");

            // 🔹 Calculate total again (SECURITY)
            decimal totalAmount = cartItems.Sum(i => i.Price * i.Quantity);

            // 🔹 Create Order
            var order = new Order
            {
                UserId = userId,
                OrderNumber = $"ORD-{DateTime.UtcNow:yyyyMMddHHmmss}",
                OrderStatus = "Pending",
                CreatedAt = DateTime.UtcNow,
                //PaymentId = dto.RazorpayPaymentId,
                ShippingAddressId = dto.AddressId,
                TotalAmount = totalAmount
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            // 🔹 Create Order Items
            foreach (var item in cartItems)
            {
                var orderItem = new OrderItem
                {
                    OrderId = order.Id,
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    Price = item.Price
                };

                _context.OrderItems.Add(orderItem);
            }

            await _context.SaveChangesAsync();

            // 🔹 Clear Cart AFTER order success
            _context.CartItems.RemoveRange(cartItems);
            await _context.SaveChangesAsync();

            // 🔹 Return result DTO
            return new OrderResultDto
            {
                OrderId = order.Id,
                OrderNumber = order.OrderNumber
            };
        }

        // ======================================================
        // 3️⃣ SAVE ADDRESS (OPTIONAL)
        // ======================================================
        public async Task SaveAddressAsync(string userId, AddressDto shippingAddress)
        {
            var address = new Address
            {
                UserId = userId,
                FullName = shippingAddress.FullName,
                AddressLine = shippingAddress.AddressLine,
                City = shippingAddress.City,
                State = shippingAddress.State,
                PostalCode = shippingAddress.PostalCode,
                Phone = shippingAddress.Phone
            };

            await _context.Addresses.AddAsync(address);
            await _context.SaveChangesAsync();
        }
    }
}
