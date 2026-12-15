var builder = DistributedApplication.CreateBuilder(args);

var api = builder.AddDotnetProject("api", "../TerraformHero.Api/TerraformHero.Api.csproj");

builder.AddJavaScriptApp("web", "../../../frontend", "start")
    .WithHttpEndpoint(env: "PORT")
    .WithReference(api);

await builder.Build().RunAsync();