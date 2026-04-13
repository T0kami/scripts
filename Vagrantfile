Vagrant.configure("2") do |config|
  config.vm.box = "debian/bookworm64"
  
  # Static IP to make it easy to target from our app
  config.vm.network "private_network", ip: "192.168.56.10"

  config.vm.provider "virtualbox" do |vb|
    vb.memory = "1024"
    vb.cpus = 1
  end

  # Create a directory on the guest to drop scripts if needed, though we can also pipe them over SSH
  config.vm.provision "shell", inline: <<-SHELL
    apt-get update
    # Install any needed utilities here
  SHELL
end
