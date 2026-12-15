var builder = DistributedApplication.CreateBuilder(args);

builder.AddDotnetProject("api", "../TerraformHero.Api/TerraformHero.Api.csproj");

await builder.Build().RunAsync();