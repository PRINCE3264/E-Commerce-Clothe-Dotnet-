namespace Pandit.Models.ViewModels
{
    public class CartOperationResponseViewModel
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public int CartItemsCount { get; set; }
        public decimal TotalAmount { get; set; }
    }
}
