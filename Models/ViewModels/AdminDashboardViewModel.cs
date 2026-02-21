using System.Collections.Generic;
using Pandit.Models;

namespace Pandit.Models.ViewModels
{
    public class AdminDashboardViewModel
    {
        public int TotalUsers { get; set; }
        public int TotalProducts { get; set; }
        public int TotalOrders { get; set; }
        public decimal TotalRevenue { get; set; }
        public int TotalInquiries { get; set; }
        public IEnumerable<Order> RecentOrders { get; set; }
        public IEnumerable<ContactMessage> RecentInquiries { get; set; }
    }
}
