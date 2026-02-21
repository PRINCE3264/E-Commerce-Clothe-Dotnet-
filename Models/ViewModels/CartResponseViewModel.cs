namespace Pandit.Models.ViewModels
{

    public class CartResponseViewModel
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public CartDto? Data { get; set; }
    }
}
