using Microsoft.EntityFrameworkCore;
using Pandit.Data;
using Pandit.Models;
using Pandit.Models.DTOs;
using Pandit.Services.Interfaces;

namespace Pandit.Services.Implementations
{
    public class OrderService : IOrderService
    {
        private readonly ApplicationDbContext _context;
        private readonly IWhatsAppService _whatsAppService;

        public OrderService(ApplicationDbContext context, IWhatsAppService whatsAppService)
        {
            _context = context;
            _whatsAppService = whatsAppService;
        }

        public async Task<OrderResponseDto> CreateOrderAsync(string userId, CreateOrderDto dto)
        {
            var cartItems = await _context.CartItems
                .Include(ci => ci.Product)
                .Include(ci => ci.ProductVariant)
                .Include(ci => ci.Cart)
                .Where(ci => ci.Cart.UserId == userId)
                .ToListAsync();

            if (!cartItems.Any())
                throw new Exception("Cart is empty");

            var address = await _context.Addresses
                .FirstOrDefaultAsync(a => a.Id == dto.ShippingAddressId && a.UserId == userId);

            if (address == null)
                throw new Exception("Shipping address not found");

            decimal subtotal = 0;
            var orderItemsList = new List<OrderItem>();

            foreach (var item in cartItems)
            {
                var product = item.Product;
                var variant = item.ProductVariant;

                decimal price = (variant?.PriceOverride) ?? (product.DiscountedPrice ?? product.Price);

                if (variant != null)
                {
                    if (variant.StockQuantity < item.Quantity)
                        throw new Exception($"Insufficient stock for {product.Name} ({variant.Color}/{variant.Size}). Available: {variant.StockQuantity}");
                    
                    variant.StockQuantity -= item.Quantity;
                    _context.ProductVariants.Update(variant);
                }
                else
                {
                    if (product.StockQuantity < item.Quantity)
                         throw new Exception($"Insufficient stock for {product.Name}. Available: {product.StockQuantity}");

                    product.StockQuantity -= item.Quantity;
                    _context.Products.Update(product);
                }

                subtotal += price * item.Quantity;

                orderItemsList.Add(new OrderItem
                {
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    Price = price,
                    SelectedColor = item.SelectedColor,
                    SelectedSize = item.SelectedSize
                });
            }

            var shipping = 50m;
            var tax = subtotal * 0.18m;

            var order = new Order
            {
                UserId = userId,
                OrderStatus = "Pending",
                ShippingAddressId = address.Id,
                ShippingCharge = shipping,
                TaxAmount = tax,
                DiscountAmount = 0,
                TotalAmount = subtotal + shipping + tax,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            order.OrderNumber = $"ORD-{order.Id}";

            foreach (var orderItem in orderItemsList)
            {
                orderItem.OrderId = order.Id;
            }

            _context.OrderItems.AddRange(orderItemsList);
            _context.CartItems.RemoveRange(cartItems);

            await _context.SaveChangesAsync();
            return await GetOrderByIdInternal(order.Id);
        }

        public async Task<List<OrderResponseDto>> GetUserOrdersAsync(string userId)
        {
            if (string.IsNullOrEmpty(userId)) return new List<OrderResponseDto>();

            var orders = await _context.Orders
                .Where(o => o.UserId == userId)
                .Include(o => o.OrderItems).ThenInclude(i => i.Product)
                .Include(o => o.ShippingAddress)
                .OrderByDescending(o => o.CreatedAt)
                .ToListAsync();

            return orders.Select(MapSafe).ToList();
        }

        public async Task<OrderResponseDto?> GetOrderDetailsAsync(int id, string userId)
        {
            var order = await _context.Orders
                .Where(o => o.Id == id && o.UserId == userId)
                .Include(o => o.OrderItems).ThenInclude(i => i.Product)
                .Include(o => o.ShippingAddress)
                .FirstOrDefaultAsync();

            return order == null ? null : MapSafe(order);
        }

        private async Task<OrderResponseDto> GetOrderByIdInternal(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems).ThenInclude(i => i.Product)
                .Include(o => o.ShippingAddress)
                .FirstAsync(o => o.Id == id);

            return MapSafe(order);
        }

        private OrderResponseDto MapSafe(Order order)
        {
            return new OrderResponseDto
            {
                OrderId = order.Id,
                OrderNumber = order.OrderNumber ?? $"ORD-{order.Id}",
                Status = order.OrderStatus,
                TotalAmount = order.TotalAmount,
                ShippingCharge = order.ShippingCharge,
                TaxAmount = order.TaxAmount,
                DiscountAmount = order.DiscountAmount,
                CreatedAt = order.CreatedAt,
                UpdatedAt = order.UpdatedAt,

                ShippingAddress = order.ShippingAddress == null ? null : new AddressDto
                {
                    AddressId = order.ShippingAddress.Id,
                    FullName = order.ShippingAddress.FullName ?? "",
                    Phone = order.ShippingAddress.Phone ?? "",
                    AddressLine = order.ShippingAddress.AddressLine ?? "",
                    City = order.ShippingAddress.City ?? "",
                    State = order.ShippingAddress.State ?? "",
                    PostalCode = order.ShippingAddress.PostalCode ?? "",
                    Country = order.ShippingAddress.Country ?? "India"
                },

                Items = order.OrderItems?.Select(i => new OrderItemDto
                {
                    OrderItemId = i.Id,
                    ProductId = i.ProductId,
                    ProductName = i.Product?.Name ?? "Unknown",
                    ProductImage = i.Product?.ImageUrl ?? "/images/no-image.png",
                    Quantity = i.Quantity,
                    Price = i.Price,
                    Color = i.SelectedColor,
                    Size = i.SelectedSize
                }).ToList() ?? new List<OrderItemDto>()
            };
        }

        public async Task CancelOrderAsync(int id, string userId)
        {
            var order = await _context.Orders
                .FirstOrDefaultAsync(o => o.Id == id && o.UserId == userId);

            if (order == null)
                throw new Exception("Order not found");

            order.OrderStatus = "Cancelled";
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ResendWhatsAppAsync(int orderId, string userId)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems).ThenInclude(i => i.Product)
                .Include(o => o.ShippingAddress)
                .Include(o => o.User).ThenInclude(u => u.Profile) // ✅ Include Profile
                .FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId);

            if (order == null) throw new Exception("Order not found or access denied");

            string targetPhone = order.User?.Profile?.Phone ?? order.ShippingAddress?.Phone ?? order.User?.PhoneNumber;

            if (string.IsNullOrEmpty(targetPhone)) throw new Exception("No phone number found for notification");

            return await _whatsAppService.SendOrderConfirmationAsync(order, targetPhone);
        }

        public async Task<bool> UpdateOrderStatusAsync(int orderId, string status)
        {
            var order = await _context.Orders
                .Include(o => o.ShippingAddress)
                .Include(o => o.User).ThenInclude(u => u.Profile) // ✅ Include Profile
                .FirstOrDefaultAsync(o => o.Id == orderId);

            if (order == null) return false;

            order.OrderStatus = status;
            order.UpdatedAt = DateTime.UtcNow;

            _context.Orders.Update(order);
            await _context.SaveChangesAsync();

            try
            {
                string targetPhone = order.User?.Profile?.Phone ?? order.ShippingAddress?.Phone ?? order.User?.PhoneNumber;
                if (!string.IsNullOrEmpty(targetPhone))
                {
                    await SendOrderStatusUpdateAsync(order, targetPhone);
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error sending status update WhatsApp: {ex.Message}");
            }

            return true;
        }

        private async Task<bool> SendOrderStatusUpdateAsync(Order order, string phone)
        {
            return await _whatsAppService.SendOrderStatusUpdateAsync(order, phone);
        }
    }
}
