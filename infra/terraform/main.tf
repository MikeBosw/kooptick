variable "gce_ssh_user" {
  default="mb"
}

variable "gce_ssh_pub_key_file" {
  default="~/.ssh/kooptick-llc.0.pub"
}

variable "db_pass" {
  type=string
}

variable "google_timezone_api_key" {
  type=string
}

terraform {
  required_providers {
    google = {
      source = "hashicorp/google"
    }
  }
}

provider "google" {
  credentials = file("terraform-credentials.json.secret")

  project = "kooptick"
  region  = "us-central1"
  zone    = "us-central1-a"
}

provider "google-beta" {
  credentials = file("terraform-credentials.json.secret")

  project = "kooptick"
  region  = "us-central1"
  zone    = "us-central1-a"
}

resource "google_compute_network" "vpc_network" {
  name = "kooptick"
  routing_mode = "GLOBAL"
}

resource "google_vpc_access_connector" "default" {
  provider = google-beta
  name = "kooptick-serverless-vpc"
  network = google_compute_network.vpc_network.name
  region = "us-central1"
  ip_cidr_range = "10.8.0.0/28"
}

resource "google_compute_instance" "vm_instance" {
  name         = "ktlb-001"
  machine_type = "n1-standard-1"
  tags = ["ssh","http","https"]

  boot_disk {
    initialize_params {
      image = "ubuntu-os-cloud/ubuntu-2004-lts"
      size = 20
    }
    auto_delete = false
  }

  network_interface {
    network = google_compute_network.vpc_network.name
    access_config {
      nat_ip = "35.223.213.113"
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

resource "google_cloud_run_service" "jooptick" {
  name     = "jooptick-gcr"
  location = "us-central1"

  template {
    spec {
      containers {
        image = "gcr.io/kooptick/jooptick"
        env {
          name = "DB_HOST"
          value = google_sql_database_instance.default.first_ip_address
        }
        env {
          name = "DB_PASS"
          value = var.db_pass
        }
        env {
          name = "GOOGLE_TIME_ZONE_API_KEY"
          value = var.google_timezone_api_key
        }
      }
      container_concurrency = 1
      // for some reason, terraform won't let me use this attribute, so it'll be 300.
      # timeout_seconds = 900
    }

    metadata {
      annotations = {
        "autoscaling.knative.dev/maxScale"      = "1000"
        "run.googleapis.com/cloudsql-instances" = google_sql_database_instance.default.connection_name
        "run.googleapis.com/client-name"        = "terraform"
        "run.googleapis.com/vpc-access-connector" = google_vpc_access_connector.default.name
      }
    }
  }
}

data "google_iam_policy" "noauth" {
  binding {
    role = "roles/run.invoker"
    members = [
      "allUsers",
    ]
  }
}

resource "google_cloud_run_service_iam_policy" "noauth" {
  location    = google_cloud_run_service.jooptick.location
  project     = google_cloud_run_service.jooptick.project
  service     = google_cloud_run_service.jooptick.name

  policy_data = data.google_iam_policy.noauth.policy_data
}

resource "google_sql_database_instance" "default" {
  database_version = "POSTGRES_13"
  name             = "kooptick-db-production"

  settings {
    maintenance_window {
      day = 1
      hour = 0
    }
    tier             = "db-custom-4-26624"
  }
}
