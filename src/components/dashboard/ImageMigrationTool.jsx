import { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getProducts, updateProduct } from '../../services/admin';
import { uploadImageFromUrl } from '../../services/media';

const ImageMigrationTool = () => {
  const { token } = useContext(AuthContext);
  const [status, setStatus] = useState('idle'); // idle, analyzing, migrating, completed
  const [progress, setProgress] = useState({
    total: 0,
    current: 0,
    migrated: 0,
    failed: 0,
    skipped: 0,
  });
  const [logs, setLogs] = useState([]);
  const [products, setProducts] = useState([]);
  const [errors, setErrors] = useState([]);

  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { timestamp, message, type }]);
  };

  const analyzeImages = async () => {
    setStatus('analyzing');
    setLogs([]);
    setErrors([]);
    addLog('Starting image analysis...');

    try {
      // Fetch all products
      addLog('Fetching all products...');
      const response = await getProducts(token, { limit: 10000 });

      let allProducts = [];
      if (response.success && response.data) {
        allProducts = Array.isArray(response.data) ? response.data : response.data.products || [];
      } else if (response.products) {
        allProducts = response.products;
      }

      addLog(`Found ${allProducts.length} products`);

      // Filter products with external images
      const productsWithExternalImages = [];
      let totalImages = 0;

      for (const product of allProducts) {
        const externalImages = [];

        if (Array.isArray(product.images)) {
          for (const img of product.images) {
            const imageUrl = typeof img === 'string' ? img : img.url;
            // Check if image is external (not from our Cloudinary)
            if (imageUrl && !imageUrl.includes('res.cloudinary.com')) {
              externalImages.push(imageUrl);
              totalImages++;
            }
          }
        } else if (product.images && !product.images.includes('res.cloudinary.com')) {
          externalImages.push(product.images);
          totalImages++;
        }

        if (externalImages.length > 0) {
          productsWithExternalImages.push({
            ...product,
            externalImages,
          });
        }
      }

      setProducts(productsWithExternalImages);
      setProgress({
        total: productsWithExternalImages.length,
        current: 0,
        migrated: 0,
        failed: 0,
        skipped: 0,
      });

      addLog(`Found ${productsWithExternalImages.length} products with external images (${totalImages} total images)`, 'success');

      if (productsWithExternalImages.length === 0) {
        addLog('No external images found. All images are already hosted on Cloudinary!', 'success');
        setStatus('completed');
      } else {
        setStatus('idle');
      }
    } catch (error) {
      addLog(`Error analyzing images: ${error.message}`, 'error');
      setStatus('idle');
    }
  };

  const migrateImages = async () => {
    if (products.length === 0) {
      addLog('No products to migrate. Run analysis first.', 'error');
      return;
    }

    setStatus('migrating');
    addLog('Starting image migration...');

    let migrated = 0;
    let failed = 0;
    let skipped = 0;
    const errorList = [];

    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      setProgress(prev => ({ ...prev, current: i + 1 }));

      addLog(`[${i + 1}/${products.length}] Processing: ${product.name}`);

      try {
        const newImages = [];
        let hasChanges = false;

        // Process each external image
        for (const externalUrl of product.externalImages) {
          try {
            addLog(`  Uploading image: ${externalUrl.substring(0, 50)}...`);

            // Upload image from URL to Cloudinary
            const uploadResponse = await uploadImageFromUrl(token, externalUrl);

            // Check if backend endpoint is not implemented
            if (uploadResponse.requiresBackend) {
              addLog(`  ✗ Backend endpoint not implemented. See BACKEND_IMAGE_MIGRATION_API.md`, 'error');
              addLog(`  Migration stopped. Please implement the backend endpoint first.`, 'error');
              setStatus('idle');
              setErrors([{
                product: 'System',
                error: 'Backend endpoint /api/admin/media/upload-from-url not implemented. See BACKEND_IMAGE_MIGRATION_API.md for details.',
              }]);
              return; // Stop migration
            }

            if (uploadResponse.success && uploadResponse.data) {
              const cloudinaryUrl = uploadResponse.data.url || uploadResponse.data.secure_url;
              newImages.push(cloudinaryUrl);
              addLog(`  ✓ Uploaded to: ${cloudinaryUrl.substring(0, 50)}...`, 'success');
              hasChanges = true;
            } else {
              addLog(`  ✗ Failed to upload: ${uploadResponse.message}`, 'error');
              newImages.push(externalUrl); // Keep original URL
              errorList.push({
                product: product.name,
                sku: product.sku,
                image: externalUrl,
                error: uploadResponse.message,
              });
            }
          } catch (imgError) {
            addLog(`  ✗ Error uploading: ${imgError.message}`, 'error');
            newImages.push(externalUrl); // Keep original URL
            errorList.push({
              product: product.name,
              sku: product.sku,
              image: externalUrl,
              error: imgError.message,
            });
          }
        }

        // Update product with new image URLs if any were successfully migrated
        if (hasChanges && newImages.length > 0) {
          try {
            // Convert URLs to proper image objects that match the backend schema
            const imageObjects = newImages.map((url, index) => ({
              url,
              alt: `${product.name} - Image ${index + 1}`,
              isPrimary: index === 0, // First image is primary
              order: index,
            }));

            // Send JSON with proper image objects (not FormData - we're updating URLs, not uploading files)
            const updateData = {
              images: imageObjects,
            };

            const updateResponse = await updateProduct(token, product._id, updateData);

            if (updateResponse.success !== false) {
              addLog(`  ✓ Updated product with new URLs`, 'success');
              migrated++;
            } else {
              addLog(`  ✗ Failed to update product: ${updateResponse.message}`, 'error');
              failed++;
              errorList.push({
                product: product.name,
                sku: product.sku,
                error: `Failed to update product: ${updateResponse.message}`,
              });
            }
          } catch (updateError) {
            addLog(`  ✗ Error updating product: ${updateError.message}`, 'error');
            failed++;
            errorList.push({
              product: product.name,
              sku: product.sku,
              error: updateError.message,
            });
          }
        } else {
          addLog(`  - No changes made for this product`, 'warning');
          skipped++;
        }
      } catch (error) {
        addLog(`  ✗ Error processing product: ${error.message}`, 'error');
        failed++;
        errorList.push({
          product: product.name,
          sku: product.sku,
          error: error.message,
        });
      }
    }

    setProgress(prev => ({ ...prev, migrated, failed, skipped }));
    setErrors(errorList);
    setStatus('completed');

    addLog('--- Migration Summary ---', 'info');
    addLog(`Total products processed: ${products.length}`);
    addLog(`Successfully migrated: ${migrated}`, 'success');
    addLog(`Failed: ${failed}`, failed > 0 ? 'error' : 'info');
    addLog(`Skipped: ${skipped}`, 'warning');
    addLog('Migration completed!', 'success');
  };

  const resetTool = () => {
    setStatus('idle');
    setProgress({ total: 0, current: 0, migrated: 0, failed: 0, skipped: 0 });
    setLogs([]);
    setProducts([]);
    setErrors([]);
  };

  const exportErrorReport = () => {
    if (errors.length === 0) {
      alert('No errors to export');
      return;
    }

    const csvContent = [
      ['Product Name', 'SKU', 'Image/Error'].join(','),
      ...errors.map(err => [
        `"${err.product}"`,
        err.sku || 'N/A',
        `"${err.image || err.error}"`,
      ].join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `image-migration-errors-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Image Migration Tool</h1>
        <p className="text-gray-600">
          Migrate all product images from external URLs to your Cloudinary media library
        </p>
      </div>

      {/* Status Card */}
      <div className="gradient-border-subtle rounded-xl p-6 mb-6 bg-white">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-800">{progress.total}</div>
            <div className="text-sm text-gray-600">Total Products</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{progress.current}</div>
            <div className="text-sm text-gray-600">Current</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{progress.migrated}</div>
            <div className="text-sm text-gray-600">Migrated</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{progress.failed}</div>
            <div className="text-sm text-gray-600">Failed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{progress.skipped}</div>
            <div className="text-sm text-gray-600">Skipped</div>
          </div>
        </div>

        {/* Progress Bar */}
        {status === 'migrating' && progress.total > 0 && (
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                style={{ width: `${(progress.current / progress.total) * 100}%` }}
              />
            </div>
            <p className="text-center text-sm text-gray-600 mt-2">
              {Math.round((progress.current / progress.total) * 100)}% Complete
            </p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="gradient-border-subtle rounded-xl p-6 mb-6 bg-white">
        <h2 className="text-lg font-semibold mb-4">Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={analyzeImages}
            disabled={status === 'analyzing' || status === 'migrating'}
            className="px-6 py-2 text-white rounded-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
            style={{ backgroundColor: status === 'analyzing' || status === 'migrating' ? undefined : '#2e358b' }}
          >
            {status === 'analyzing' ? 'Analyzing...' : 'Step 1: Analyze Images'}
          </button>

          <button
            onClick={migrateImages}
            disabled={status !== 'idle' || products.length === 0}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {status === 'migrating' ? 'Migrating...' : 'Step 2: Migrate Images'}
          </button>

          <button
            onClick={resetTool}
            disabled={status === 'analyzing' || status === 'migrating'}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Reset
          </button>

          {errors.length > 0 && (
            <button
              onClick={exportErrorReport}
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Export Error Report
            </button>
          )}
        </div>

        <div className="mt-4">
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>⚠ Important:</strong> This process will download images from external sources and upload them to your Cloudinary account.
              Make sure you have sufficient Cloudinary storage space. The process cannot be undone automatically.
            </p>
          </div>
        </div>
      </div>

      {/* Logs */}
      <div className="gradient-border-subtle rounded-xl p-6 bg-white">
        <h2 className="text-lg font-semibold mb-4">Activity Log</h2>
        <div className="bg-gray-900 text-gray-100 rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm">
          {logs.length === 0 ? (
            <p className="text-gray-400">No activity yet. Click "Analyze Images" to start.</p>
          ) : (
            logs.map((log, index) => (
              <div
                key={index}
                className={`mb-1 ${
                  log.type === 'error' ? 'text-red-400' :
                  log.type === 'success' ? 'text-green-400' :
                  log.type === 'warning' ? 'text-yellow-400' :
                  'text-gray-300'
                }`}
              >
                <span className="text-gray-500">[{log.timestamp}]</span> {log.message}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageMigrationTool;
