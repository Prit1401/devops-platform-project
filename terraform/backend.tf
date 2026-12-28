terraform {
  backend "s3" {
    bucket       = "devops-platform-tfstate-216505205497-us-east-1"
    key          = "devops-platform/dev/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}
