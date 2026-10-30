package com.precisionauto.booking.service;

import com.precisionauto.booking.entity.Vehicle;
import com.precisionauto.booking.exception.InvalidAppointmentException;
import com.precisionauto.booking.exception.ResourceNotFoundException;
import com.precisionauto.booking.repository.VehicleRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VehicleServiceImpl implements VehicleService {

    private final VehicleRepository vehicleRepository;

    public VehicleServiceImpl(VehicleRepository vehicleRepository) {
        this.vehicleRepository = vehicleRepository;
    }

    @Override
    public Vehicle createVehicle(Vehicle vehicle) {
        if (vehicle.getRegistrationNumber() == null || vehicle.getRegistrationNumber().trim().isEmpty()) {
            throw new InvalidAppointmentException("Vehicle registration number is required");
        }
        if (vehicleRepository.existsByRegistrationNumber(vehicle.getRegistrationNumber())) {
            throw new InvalidAppointmentException("Vehicle with registration number " + vehicle.getRegistrationNumber() + " already exists");
        }
        return vehicleRepository.save(vehicle);
    }

    @Override
    public Vehicle getVehicleById(Long id) {
        return vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with ID: " + id));
    }

    @Override
    public List<Vehicle> getAllVehicles() {
        return vehicleRepository.findAll();
    }

    @Override
    public List<Vehicle> getVehiclesByCustomerId(Long customerId) {
        return vehicleRepository.findByCustomerId(customerId);
    }

    @Override
    public Vehicle updateVehicle(Long id, Vehicle vehicleDetails) {
        Vehicle vehicle = getVehicleById(id);
        vehicle.setMake(vehicleDetails.getMake());
        vehicle.setModel(vehicleDetails.getModel());
        vehicle.setYear(vehicleDetails.getYear());
        vehicle.setFuelType(vehicleDetails.getFuelType());
        vehicle.setMileage(vehicleDetails.getMileage());
        vehicle.setVin(vehicleDetails.getVin());
        if (!vehicle.getRegistrationNumber().equals(vehicleDetails.getRegistrationNumber())) {
            if (vehicleRepository.existsByRegistrationNumber(vehicleDetails.getRegistrationNumber())) {
                throw new InvalidAppointmentException("Registration number already in use by another vehicle");
            }
            vehicle.setRegistrationNumber(vehicleDetails.getRegistrationNumber());
        }
        return vehicleRepository.save(vehicle);
    }

    @Override
    public void deleteVehicle(Long id) {
        Vehicle vehicle = getVehicleById(id);
        vehicleRepository.delete(vehicle);
    }
}
