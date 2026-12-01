{
  description = "repo-wrapped: Go REST API + React frontend; dev shell with every tool the repo needs";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs = { nixpkgs, ... }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" "x86_64-darwin" "aarch64-darwin" ];
      forAll = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      devShells = forAll (pkgs: {
        default = pkgs.mkShell {
          packages = [
            pkgs.go             # backend (the version go.mod asks for must be <= this one)
            pkgs.gcc            # cgo, needed by the Go race detector (go test -race)
            pkgs.golangci-lint  # Go linter
            pkgs.nodejs         # runs the spec tooling and vite
            pkgs.bun            # web installs and scripts
            pkgs.oxlint         # web linter
            pkgs.just
            pkgs.git
            pkgs.gh
            pkgs.watchexec      # restarts the dev API when a Go file changes

            # Language servers the editor (Zed) finds on PATH through direnv
            pkgs.gopls                       # Go
            pkgs.golangci-lint-langserver    # Go lint diagnostics in the editor
            pkgs.vtsls                       # TypeScript
            pkgs.nil                         # Nix
            pkgs.nixd                        # Nix
            pkgs.bash-language-server
            pkgs.just-lsp
            pkgs.yaml-language-server
          ];
        };
      });
    };
}
