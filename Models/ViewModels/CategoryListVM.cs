public class CategoryListVM
{
    public int Id { get; set; }

    public string Name { get; set; }
    public string ParentCategoryName { get; set; }

    public bool IsActive { get; set; }
    public int ProductCount { get; set; }
}
