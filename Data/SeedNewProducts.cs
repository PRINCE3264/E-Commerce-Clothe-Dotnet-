using Pandit.Data;
using Pandit.Models;
using Microsoft.EntityFrameworkCore;

namespace Pandit.Data
{
    public static class SeedNewProducts
    {
        public static async Task Seed(ApplicationDbContext context)
        {
            var categories = await context.Categories.ToListAsync();
            var womenCat = categories.FirstOrDefault(c => c.Name.Contains("Women")) ?? categories.First();
            var menCat = categories.FirstOrDefault(c => c.Name.Contains("Men")) ?? categories.First();

            var newProducts = new List<Product>
            {
                new Product
                {
                    Name = "3Diva Dress House",
                    CategoryId = womenCat.Id,
                    Price = 1200,
                    DiscountedPrice = 499,
                    IsOnSale = true,
                    StockQuantity = 50,
                    Sizes = "L",
                    Colors = "Green,Yellow",
                    ImageUrl = "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
                    SKU = "DIVA-001",
                    Brand = "Diva Dress House",
                    Description = "Elegant dress from Diva Dress House."
                },
                new Product
                {
                    Name = "Royal Rose Boutique",
                    CategoryId = womenCat.Id,
                    Price = 799,
                    DiscountedPrice = 299,
                    IsOnSale = true,
                    StockQuantity = 40,
                    Sizes = "M,XL,L",
                    Colors = "Grey,Blue,Purple",
                    ImageUrl = "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
                    SKU = "ROYAL-001",
                    Brand = "Royal Rose Boutique",
                    Description = "Premium boutique wear."
                },
                new Product
                {
                    Name = "Pretty Pearl Wear",
                    CategoryId = womenCat.Id,
                    Price = 399,
                    DiscountedPrice = 199,
                    IsOnSale = true,
                    StockQuantity = 60,
                    Sizes = "M,S",
                    Colors = "Maroon,SkyBlue",
                    ImageUrl = "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
                    SKU = "PEARL-001",
                    Brand = "Pretty Pearl Wear",
                    Description = "Elegant pearl collection."
                },
                new Product
                {
                    Name = "Men Half Pant",
                    CategoryId = menCat.Id,
                    Price = 399,
                    DiscountedPrice = 199,
                    IsOnSale = true,
                    StockQuantity = 100,
                    Sizes = "XL,S",
                    Colors = "Red,Green,White",
                    ImageUrl = "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
                    SKU = "MEN-HP-001",
                    Brand = "Pandit",
                    Description = "Comfortable men half pants."
                },
                new Product
                {
                    Name = "Mens Marriage Blazer",
                    CategoryId = menCat.Id,
                    Price = 4500,
                    DiscountedPrice = 1125, // 75% off
                    IsOnSale = true,
                    StockQuantity = 20,
                    Sizes = "M,L,XL",
                    Colors = "Black,Navy,Gold",
                    ImageUrl = "https://images.unsplash.com/photo-1507679799987-c73779587ccf?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
                    SKU = "MEN-MB-001",
                    Brand = "Marriage Blazer",
                    Description = "Luxury marriage blazer for men."
                }
            };

            foreach (var p in newProducts)
            {
                if (!await context.Products.AnyAsync(x => x.SKU == p.SKU))
                {
                    await context.Products.AddAsync(p);
                }
            }

            await context.SaveChangesAsync();
        }
    }
}
