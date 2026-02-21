using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Pandit.Models;

namespace Pandit.Data
{
    public class ApplicationDbContext
        : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // ===================== DbSets =====================
        public DbSet<Category> Categories { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<ProductVariant> ProductVariants { get; set; }
        public DbSet<ProductReview> ProductReviews { get; set; }

        public DbSet<Cart> Carts { get; set; }
        public DbSet<CartItem> CartItems { get; set; }

        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<UserProfile> UserProfiles { get; set; }
        public DbSet<Payment> Payments { get; set; }
        public DbSet<Address> Addresses { get; set; }
        public DbSet<WhatsAppLog> WhatsAppLogs { get; set; }
        public DbSet<ContactMessage> ContactMessages { get; set; }
        public DbSet<Blog> Blogs { get; set; }
        public DbSet<BlogReview> BlogReviews { get; set; }
        public DbSet<WishlistItem> WishlistItems { get; set; }


        // ===================== Model Configuration =====================
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ---------- CATEGORY (Self Reference) ----------
            modelBuilder.Entity<Category>()
                .HasOne(c => c.ParentCategory)
                .WithMany(c => c.SubCategories)
                .HasForeignKey(c => c.ParentCategoryId)
                .OnDelete(DeleteBehavior.Restrict);



            modelBuilder.Entity<ApplicationUser>()
                .HasOne(u => u.Profile)
                .WithOne(p => p.User)
                .HasForeignKey<UserProfile>(p => p.UserId);

            //protected override void OnModelCreating(ModelBuilder modelBuilder)




            //base.OnModelCreating(builder);

            //builder.Entity<ApplicationUser>()
            //    .HasOne(u => u.Profile)
            //    .WithOne(p => p.User)
            //    .HasForeignKey<UserProfile>(p => p.UserId);


            modelBuilder.Entity<Order>()
                .HasOne(o => o.ShippingAddress)
                .WithMany()
                .HasForeignKey(o => o.ShippingAddressId)
                .OnDelete(DeleteBehavior.Restrict); // or .Cascade

            // ---------- PRODUCT ----------
            modelBuilder.Entity<Product>()
                    .HasIndex(p => p.SKU)
                    .IsUnique();

            modelBuilder.Entity<Product>()
                .HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Cascade);


            modelBuilder.Entity<ProductReview>()
    .HasOne(r => r.Product)
    .WithMany(p => p.Reviews)
    .HasForeignKey(r => r.ProductId);



            modelBuilder.Entity<ProductReview>()
                .HasOne(r => r.User)
                .WithMany()
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            // ---------- BLOG REVIEW ----------
            modelBuilder.Entity<BlogReview>()
                .HasOne(r => r.Blog)
                .WithMany(b => b.Reviews)
                .HasForeignKey(r => r.BlogId)
                .OnDelete(DeleteBehavior.Cascade);

            // ---------- CART ----------
            modelBuilder.Entity<Cart>()
                .HasOne(c => c.User)
                .WithMany()
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<CartItem>()
                .HasOne(ci => ci.Cart)
                .WithMany(c => c.CartItems)
                .HasForeignKey(ci => ci.CartId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<CartItem>()
                .HasOne(ci => ci.Product)
                .WithMany()
                .HasForeignKey(ci => ci.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            // ---------- ORDER ----------
            modelBuilder.Entity<Order>()
                .HasOne(o => o.User)
                .WithMany(u => u.Orders)
                .HasForeignKey(o => o.UserId)
                .OnDelete(DeleteBehavior.Restrict); // ✅ FIX MULTIPLE CASCADE PATH

            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.OrderItems)
                .HasForeignKey(oi => oi.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany(p => p.OrderItems)
                .HasForeignKey(oi => oi.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            // ---------- PAYMENT ----------
            modelBuilder.Entity<Payment>()
                .HasOne(p => p.Order)
                .WithOne(o => o.Payment)
                .HasForeignKey<Payment>(p => p.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            // ---------- ADDRESS ----------
            modelBuilder.Entity<Address>()
                .HasOne(a => a.User)
                .WithMany()
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            // ---------- DECIMAL PRECISION (IMPORTANT) ----------
            modelBuilder.Entity<Product>()
                .Property(p => p.Price)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Product>()
                .Property(p => p.DiscountedPrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<CartItem>()
                .Property(ci => ci.Price)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Order>()
                .Property(o => o.TotalAmount)
                .HasPrecision(18, 2);

            modelBuilder.Entity<OrderItem>()
                .Property(oi => oi.Price)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Payment>()
                .Property(p => p.Amount)
                .HasPrecision(18, 2);


            modelBuilder.Entity<Order>()
    .Property(o => o.ShippingCharge)
    .HasPrecision(18, 2);

            modelBuilder.Entity<Order>()
                .Property(o => o.DiscountAmount)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Order>()
                .Property(o => o.TaxAmount)
                .HasPrecision(18, 2);

        }
    }
}






//using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
//using Microsoft.EntityFrameworkCore;
//using Pandit.Models;

//namespace Pandit.Data
//{
//    public class ApplicationDbContext
//        : IdentityDbContext<ApplicationUser>
//    {
//        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
//            : base(options)
//        {
//        }

//        // ===================== DbSets =====================
//        public DbSet<Category> Categories { get; set; }
//        public DbSet<Product> Products { get; set; }
//        public DbSet<ProductReview> ProductReviews { get; set; }

//        public DbSet<Cart> Carts { get; set; }
//        public DbSet<CartItem> CartItems { get; set; }

//        public DbSet<Order> Orders { get; set; }
//        public DbSet<OrderItem> OrderItems { get; set; }

//        public DbSet<Payment> Payments { get; set; }
//        public DbSet<Address> Addresses { get; set; }

//        // ===================== Model Configuration =====================
//        protected override void OnModelCreating(ModelBuilder modelBuilder)
//        {
//            base.OnModelCreating(modelBuilder);

//            // ---------- CATEGORY (Self Reference) ----------
//            modelBuilder.Entity<Category>()
//                .HasOne(c => c.ParentCategory)
//                .WithMany(c => c.SubCategories)
//                .HasForeignKey(c => c.ParentCategoryId)
//                .OnDelete(DeleteBehavior.Restrict);



//            //protected override void OnModelCreating(ModelBuilder modelBuilder)



//            modelBuilder.Entity<Order>()
//                .HasOne(o => o.ShippingAddress)
//                .WithMany()
//                .HasForeignKey(o => o.ShippingAddressId)
//                .OnDelete(DeleteBehavior.Restrict); // or .Cascade

//            // ---------- PRODUCT ----------
//            modelBuilder.Entity<Product>()
//                    .HasIndex(p => p.SKU)
//                    .IsUnique();

//            modelBuilder.Entity<Product>()
//                .HasOne(p => p.Category)
//                .WithMany(c => c.Products)
//                .HasForeignKey(p => p.CategoryId)
//                .OnDelete(DeleteBehavior.Cascade);


//            modelBuilder.Entity<ProductReview>()
//    .HasOne(r => r.Product)
//    .WithMany(p => p.Reviews)
//    .HasForeignKey(r => r.ProductId);



//            modelBuilder.Entity<ProductReview>()
//                .HasOne(r => r.User)
//                .WithMany()
//                .HasForeignKey(r => r.UserId)
//                .OnDelete(DeleteBehavior.Restrict);

//            // ---------- CART ----------
//            modelBuilder.Entity<Cart>()
//                .HasOne(c => c.User)
//                .WithMany()
//                .HasForeignKey(c => c.UserId)
//                .OnDelete(DeleteBehavior.Restrict);

//            modelBuilder.Entity<CartItem>()
//                .HasOne(ci => ci.Cart)
//                .WithMany(c => c.CartItems)
//                .HasForeignKey(ci => ci.CartId)
//                .OnDelete(DeleteBehavior.Cascade);

//            modelBuilder.Entity<CartItem>()
//                .HasOne(ci => ci.Product)
//                .WithMany()
//                .HasForeignKey(ci => ci.ProductId)
//                .OnDelete(DeleteBehavior.Restrict);

//            // ---------- ORDER ----------
//            modelBuilder.Entity<Order>()
//                .HasOne(o => o.User)
//                .WithMany(u => u.Orders)
//                .HasForeignKey(o => o.UserId)
//                .OnDelete(DeleteBehavior.Restrict); // ✅ FIX MULTIPLE CASCADE PATH

//            modelBuilder.Entity<OrderItem>()
//                .HasOne(oi => oi.Order)
//                .WithMany(o => o.OrderItems)
//                .HasForeignKey(oi => oi.OrderId)
//                .OnDelete(DeleteBehavior.Cascade);

//            modelBuilder.Entity<OrderItem>()
//                .HasOne(oi => oi.Product)
//                .WithMany(p => p.OrderItems)
//                .HasForeignKey(oi => oi.ProductId)
//                .OnDelete(DeleteBehavior.Restrict);

//            // ---------- PAYMENT ----------
//            modelBuilder.Entity<Payment>()
//                .HasOne(p => p.Order)
//                .WithOne(o => o.Payment)
//                .HasForeignKey<Payment>(p => p.OrderId)
//                .OnDelete(DeleteBehavior.Cascade);

//            // ---------- ADDRESS ----------
//            modelBuilder.Entity<Address>()
//                .HasOne(a => a.User)
//                .WithMany()
//                .HasForeignKey(a => a.UserId)
//                .OnDelete(DeleteBehavior.Restrict);

//            // ---------- DECIMAL PRECISION (IMPORTANT) ----------
//            modelBuilder.Entity<Product>()
//                .Property(p => p.Price)
//                .HasPrecision(18, 2);

//            modelBuilder.Entity<Product>()
//                .Property(p => p.DiscountedPrice)
//                .HasPrecision(18, 2);

//            modelBuilder.Entity<CartItem>()
//                .Property(ci => ci.Price)
//                .HasPrecision(18, 2);

//            modelBuilder.Entity<Order>()
//                .Property(o => o.TotalAmount)
//                .HasPrecision(18, 2);

//            modelBuilder.Entity<OrderItem>()
//                .Property(oi => oi.Price)
//                .HasPrecision(18, 2);

//            modelBuilder.Entity<Payment>()
//                .Property(p => p.Amount)
//                .HasPrecision(18, 2);


//            modelBuilder.Entity<Order>()
//    .Property(o => o.ShippingCharge)
//    .HasPrecision(18, 2);

//            modelBuilder.Entity<Order>()
//                .Property(o => o.DiscountAmount)
//                .HasPrecision(18, 2);

//            modelBuilder.Entity<Order>()
//                .Property(o => o.TaxAmount)
//                .HasPrecision(18, 2);

//        }
//    }
//}
