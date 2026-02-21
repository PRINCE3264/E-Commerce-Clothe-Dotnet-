public class CategoryCreateEditVM
{
    public int? Id { get; set; }              // For Edit

    public string Name { get; set; }
    public string Description { get; set; }

    public int? ParentCategoryId { get; set; }

    public bool IsActive { get; set; }

    // Dropdown ke liye
    public List<CategoryDropdownVM> ParentCategories { get; set; }
}
