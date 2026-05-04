using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace StreamForge.Data;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : IdentityDbContext<ApplicationUser>(options)
{
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<AuditLog>(b =>
        {
            b.HasKey(e => e.Id);
            b.Property(e => e.UserId).IsRequired().HasMaxLength(450);
            b.Property(e => e.Action).IsRequired().HasMaxLength(256);
            b.Property(e => e.EntityType).HasMaxLength(256);
            b.Property(e => e.EntityId).HasMaxLength(450);
            b.Property(e => e.IpAddress).HasMaxLength(45);
            b.Property(e => e.Details).HasColumnType("nvarchar(max)");
            b.HasIndex(e => e.UserId);
            b.HasIndex(e => e.Timestamp);
            b.ToTable("AuditLogs");
        });
    }
}
