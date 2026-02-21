using Pandit.Models;

namespace Pandit.Services.Interfaces
{
    public interface IWhatsAppService
    {
        Task<bool> SendOrderConfirmationAsync(Order order, string toPhoneNumber);
        Task<bool> SendOrderStatusUpdateAsync(Order order, string toPhoneNumber);
    }
}
