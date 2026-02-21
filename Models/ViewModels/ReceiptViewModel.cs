using Pandit.Models;

namespace Pandit.Models.ViewModels
{
    public class ReceiptViewModel
    {
        public Order Order { get; set; } = null!;
        public Payment? Payment { get; set; }
        public string StoreName { get; set; } = "Pandit Fashion";
        public string StoreAddress { get; set; } = "123 Boutique Street, Fashion District";
        public string StorePhone { get; set; } = "+91 98765 43210";
        public string StoreEmail { get; set; } = "sales@panditfashion.com";
        public string PreparedBy { get; set; } = "Prince Vidyarthi";
        public DateTime GeneratedAt { get; set; } = DateTime.Now;
    }
}
