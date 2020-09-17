variable "gce_ssh_user" {
  default="mb"
}
variable "gce_ssh_pub_key_file" {
  default="~/.ssh/kooptick-llc.0.pub"
}

terraform {
  required_providers {
    google = {
      source = "hashicorp/google"
    }
  }
}

provider "google" {
  version = "3.5.0"

  credentials = file("terraform-credentials.json.secret")

  project = "kooptick"
  region  = "us-central1"
  zone    = "us-central1-a"
}

resource "google_compute_network" "vpc_network" {
  name = "kooptick"
  routing_mode = "GLOBAL"
}

resource "google_compute_instance" "vm_instance" {
  name         = "ktlb-001"
  machine_type = "f1-micro"
  tags = ["ssh","http","https"]

  boot_disk {
    initialize_params {
      image = "ubuntu-os-cloud/ubuntu-2004-lts"
      size = 20
    }
  }

  network_interface {
    network = google_compute_network.vpc_network.name
    access_config {
    }
  }

  metadata = {
    ssh-keys = "${var.gce_ssh_user}:${file(var.gce_ssh_pub_key_file)}"
  }
}

resource "google_compute_firewall" "allow-http" {
  name = "kooptick-allow-http"
  network = google_compute_network.vpc_network.name
  allow {
    protocol = "tcp"
    ports    = ["80"]
  }
  target_tags = ["http"]
}
resource "google_compute_firewall" "allow-https" {
  name = "kooptick-allow-https"
  network = google_compute_network.vpc_network.name
  allow {
    protocol = "tcp"
    ports    = ["443"]
  }
  target_tags = ["https"]
}
resource "google_compute_firewall" "allow-ssh" {
  name = "kooptick-allow-ssh"
  network = google_compute_network.vpc_network.name
  allow {
    protocol = "tcp"
    ports    = ["22"]
  }
  target_tags = ["ssh"]
}

output "vm-external-ip" {
  value =   google_compute_instance.vm_instance.network_interface.0.access_config.0.nat_ip
}