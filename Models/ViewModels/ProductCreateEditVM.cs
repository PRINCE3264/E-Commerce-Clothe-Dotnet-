public class ProductCreateEditVM
{
    public int? Id { get; set; }

    public string Name { get; set; }
    public string Description { get; set; }

    public string SKU { get; set; }

    public decimal Price { get; set; }
    public decimal? DiscountedPrice { get; set; }

    public string Size { get; set; }
    public bool IsActive { get; set; }

    public int CategoryId { get; set; }

    // UI only
    public List<CategoryDropdownVM> Categories { get; set; }
}
